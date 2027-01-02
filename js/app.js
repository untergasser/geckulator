/*
 * Geckulator - connects core, state and ui
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: passes key presses to the state, asks the core for results, and hands
 * the ui what it shows, also while the values of a formula are entered.
 * Not here: no calculation, no storage, no page elements.
 */
(function () {
  'use strict';

  const { core, state, ui } = globalThis.Geckulator;

  const store = state.createStore({
    storage: state.browserStorage(),
    variableNames: core.VARIABLE_NAMES,
    constantIds: core.CONSTANTS.map((constant) => constant.id),
  });

  // The id of the formulas that the user wrote.
  const OWN_FORMULA = 'own';

  // The random numbers of the key "rand" start from a new seed for each calculation that is
  // taken over. Until then they repeat, so that the preview and "=" show the same number.
  const SEED_RANGE = 2 ** 32;
  let randomSeed = Math.random() * SEED_RANGE;
  let seededFor = 0;

  function randomFor(calculations) {
    if (calculations !== seededFor) {
      seededFor = calculations;
      randomSeed = Math.random() * SEED_RANGE;
    }
    return core.randomSource(randomSeed);
  }

  // What the core needs besides the input. After going back from the results of a formula, Ans
  // still means the value from before them.
  function calculationContext() {
    const { settings, ans, variables, memory, formula, calculations } = store.getState();
    const context = {
      angleMode: settings.angleMode,
      ans,
      variables: { ...variables, [core.MEMORY_NAME]: memory },
      random: randomFor(calculations),
    };
    if (formula !== null && formula.ansBefore !== null) {
      context.ans = formula.ansBefore;
    }
    return context;
  }

  // Keeps an error of the core in the store.
  function showError(answer) {
    store.showError({ code: answer.error, detail: answer.detail });
  }

  // The units to calculate. While a root, logarithm or power asks for its value a, they are
  // the whole input with what is typed for a.
  function unitsToCalculate(current) {
    if (current.question === null) {
      return current.units;
    }
    return state.input.withAnswer(current.question, current.units).units;
  }

  // Calculates the input, or null if there is an error. Who calculates twice for one key
  // passes one context to both, so that "rand" goes on instead of starting again.
  function calculateInput(context = calculationContext()) {
    const units = unitsToCalculate(store.getState());
    const answer = core.calculate(units, context);
    if (!answer.ok) {
      showError(answer);
      return null;
    }
    return answer.value;
  }

  // "=": returns the value, or null if there is none.
  function evaluate() {
    const { units } = store.getState();
    if (units.length === 0) {
      return null;
    }
    const value = calculateInput();
    if (value === null) {
      return null;
    }
    // HEX shows whole numbers only; like after every error, nothing is saved.
    const problem = core.hexProblem(value);
    if (store.getState().settings.numberFormat === 'hex' && problem !== null) {
      store.showError({ code: problem });
      return null;
    }
    store.acceptResult(value);
    return value;
  }

  // The value for STO, MS, M+ and M−: the result of the input, or else Ans. In a
  // formula the value of the input is calculated, but it does not become a result.
  // While a root, logarithm or power asks for its value a, there is none.
  function currentValue() {
    const current = store.getState();
    const { units, justEvaluated, ans, formula, draftingFormula } = current;
    if (current.question !== null) {
      return null;
    }
    if (justEvaluated) {
      return ans;
    }
    // An empty line means Ans, as the line itself would read it: after going back from the
    // results of a formula that is the value from before them.
    if (units.length === 0) {
      return calculationContext().ans;
    }
    if (formula !== null || draftingFormula) {
      return calculateInput();
    }
    return evaluate();
  }

  // STO and then a variable key.
  function storeVariable(name) {
    const value = currentValue();
    if (value !== null) {
      store.setVariable(name, value);
    }
  }

  // M+ and M−: the current value goes in as Ans, so the core can add it.
  function changeMemory(operator) {
    const value = currentValue();
    if (value === null) {
      return;
    }
    const context = { ...calculationContext(), ans: value };
    const answer = core.calculate([core.MEMORY_NAME, operator, 'Ans'], context);
    if (!answer.ok) {
      showError(answer);
      return;
    }
    store.setMemory(answer.value);
  }

  // The core knows which unit the constant inserts.
  function insertConstant(id) {
    const chosen = core.CONSTANTS.find((constant) => constant.id === id);
    store.insertConstant(chosen.id, chosen.input);
  }

  function formulaById(id) {
    return core.FORMULAS.find((formula) => formula.id === id);
  }

  function startFormula(id) {
    store.startFormula(id, formulaById(id).variables.length);
  }

  // Asks for the variables of a formula of the user and saves it as the one used last,
  // or shows why it cannot be used.
  function startFormulaFromUnits(units) {
    const checked = core.formulaVariables(units);
    if (!checked.ok) {
      showError(checked);
      return;
    }
    const { variables } = checked;
    store.startFormula(OWN_FORMULA, variables.length, { units, variables });
    store.saveFormula(units);
  }

  // A formula of the user, chosen in the list.
  function startOwnFormula(index) {
    startFormulaFromUnits(store.getState().formulas[index].units);
  }

  // "OK" in a new formula.
  function saveDraft() {
    const { units } = store.getState();
    if (units.length > 0) {
      startFormulaFromUnits(units);
    }
  }

  // The results of a formula of the list, or of one that the user wrote.
  function solveFormula(formula, values, context) {
    if (formula.id !== OWN_FORMULA) {
      return core.solveFormula(formula.id, values, context.angleMode);
    }
    // The entered values count here, not the stored variables of the same name.
    const own = { ...context, variables: { ...context.variables } };
    formula.variables.forEach((name, index) => {
      own.variables[name] = values[index];
    });
    const answer = core.calculate(formula.units, own);
    if (!answer.ok) {
      return answer;
    }
    return { ok: true, results: [{ symbol: '', value: answer.value }] };
  }

  // "Enter" in a formula: takes the value of the variable; after the last one, the
  // results are calculated.
  function confirmVariable() {
    if (store.getState().units.length === 0) {
      return;
    }
    // One context for the value and for the formula: "rand" in both gives two numbers.
    const context = calculationContext();
    const value = calculateInput(context);
    if (value === null) {
      return;
    }
    const { formula } = store.getState();
    if (formula.index < formula.count - 1) {
      store.confirmValue(value);
      return;
    }
    const values = [...formula.values.slice(0, formula.index), value];
    const solved = solveFormula(formula, values, context);
    if (!solved.ok) {
      showError(solved);
      return;
    }
    store.finishFormula(value, solved.results);
  }

  // "=", in a formula "Enter" or "OK". In the question of a root, logarithm or power it
  // takes the value typed for a.
  function equals() {
    const { formula, draftingFormula, question } = store.getState();
    if (question !== null) {
      store.answerQuestion();
    } else if (draftingFormula) {
      saveDraft();
    } else if (formula === null) {
      evaluate();
    } else if (formula.results !== null) {
      store.restartFormula();
    } else {
      confirmVariable();
    }
  }

  // AC also leaves a formula.
  function clear() {
    const { formula, draftingFormula } = store.getState();
    if (formula !== null || draftingFormula) {
      store.endFormula();
    } else {
      store.clearInput();
    }
  }

  // Under the results of a formula, DEL goes back to the last variable.
  function deleteBackward() {
    const { formula } = store.getState();
    if (formula !== null && formula.results !== null) {
      store.previousVariable();
    } else {
      store.deleteBackward();
    }
  }

  // In a formula, ◂ goes back one variable, but not out of a question.
  function moveCursor(steps) {
    const { formula, question } = store.getState();
    if (question === null && formula !== null && formula.index > 0 && steps < 0) {
      store.previousVariable();
    } else {
      store.moveCursor(steps);
    }
  }

  const MEMORY_OPERATIONS = {
    store() {
      const value = currentValue();
      if (value !== null) {
        store.setMemory(value);
      }
    },
    add: () => changeMemory('+'),
    subtract: () => changeMemory('−'),
    clear: () => store.clearMemory(),
  };

  // Every action of the ui, e.g. ["insert", "7"] or ["memory", "add"].
  const ACTIONS = {
    insert: store.insert,
    ask: store.ask,
    sexagesimal: store.insertSexagesimal,
    angleUnit: store.insertAngleUnit,
    shiftEng: store.shiftEng,
    factors: store.toggleFactors,
    delete: deleteBackward,
    deleteForward: store.deleteForward,
    clear,
    equals,
    startFormula,
    startOwnFormula,
    newFormula: store.startDraft,
    deleteFormula: store.deleteFormula,
    toggleSign: store.toggleSign,
    nextForm: store.nextForm,
    insertConstant,
    moveCursor,
    setCursor: store.setCursor,
    cursorStart: () => store.setCursor(0),
    cursorEnd: () => store.setCursor(store.getState().units.length),
    toggleSetting: store.toggleSetting,
    setSetting: store.setSetting,
    resetSettings: store.resetSettings,
    resetAll: store.resetAll,
    memory: (operation) => MEMORY_OPERATIONS[operation](),
    storeVariable,
    clearVariables: store.clearVariables,
    loadHistory: (index) => store.loadInput(store.getState().history[index].units),
    deleteHistory: store.deleteHistoryEntry,
    clearHistory: store.clearHistory,
  };

  // The value of a constant as text, for its explanation.
  function constantText(id) {
    const chosen = core.CONSTANTS.find((constant) => constant.id === id);
    const value = core.makeValue(chosen.value, chosen.im);
    return core.format(value, { decimalMark: ui.texts.decimalMark });
  }

  const screen = ui.createScreen({
    onAction: (name, ...values) => ACTIONS[name](...values),
    constantGroups: core.CONSTANT_GROUPS,
    constantText,
    formulas: core.FORMULAS,
  });

  // The result line of a value: as its prime factors if their key asked for them, else in the
  // form that the key ⇄ has chosen and with the exponent that the keys of ENG have shifted.
  // HEX shows whole numbers only.
  function valueResult(kind, value, formatOptions, current) {
    if (current.showFactors) {
      const factors = core.factorsText(value);
      if (factors === null) {
        return { kind: 'error', code: 'noFactors' };
      }
      return { kind, text: factors };
    }
    const form = core.resultForm([value], current.formPresses);
    const shown = { ...formatOptions, form, engShift: current.engShift };
    const text = core.format(value, shown);
    if (text !== null) {
      return { kind, text };
    }
    if (kind === 'preview') {
      return { kind: 'empty', text: '' };
    }
    return { kind: 'error', code: core.hexProblem(value) };
  }

  // The result line: { kind, text }, or { kind: "error", code, detail }. The other kinds are
  // "final" after "=", "preview" while typing, "hint" in a new formula, and "empty".
  function resultData(current, formatOptions) {
    if (current.error !== null) {
      return { kind: 'error', code: current.error.code, detail: current.error.detail };
    }
    if (current.draftingFormula) {
      return { kind: 'hint', text: '' };
    }
    // Under the results of a formula the display shows them and not Ans: what Ans cannot show,
    // as its prime factors or in HEX, must not cover them.
    if (current.formula !== null && current.formula.results !== null) {
      return { kind: 'final', text: '' };
    }
    if (current.justEvaluated) {
      return valueResult('final', current.ans, formatOptions, current);
    }
    const answer = core.calculate(unitsToCalculate(current), calculationContext());
    if (answer.ok) {
      return valueResult('preview', answer.value, formatOptions, current);
    }
    // Unfinished or wrong input shows its error only after "=".
    return { kind: 'empty', text: '' };
  }

  // The text of a value, or null if there is none. What HEX cannot show is written as
  // a decimal number.
  function formatted(value, formatOptions) {
    if (!value) {
      return null;
    }
    const decimalOptions = { ...formatOptions, numberFormat: 'normal' };
    return core.format(value, formatOptions) ?? core.format(value, decimalOptions);
  }

  // The value that Ans stands for in the input line: after "=" still the one the line was
  // calculated with, else the one the next calculation uses.
  function ansOfInput(current) {
    if (current.justEvaluated && current.ansBefore !== null) {
      return current.ansBefore;
    }
    return calculationContext().ans;
  }

  // The value that the key Ans types next, for its explanation: after going back from the
  // results of a formula the one from before them, else the last result.
  function ansOfKey(current) {
    if (current.formula !== null && current.formula.results === null) {
      return calculationContext().ans;
    }
    return current.ans;
  }

  // The entry of a formula with the values and results as texts, or null.
  function formulaData(current, formatOptions) {
    if (current.formula === null) {
      return null;
    }
    const { id, index, values, results, units } = current.formula;
    // A formula of the list has a template and a tab, one of the user its units.
    let { template, variables } = current.formula;
    let area = null;
    if (id !== OWN_FORMULA) {
      ({ template, variables, area } = formulaById(id));
    }
    let resultTexts = null;
    if (results !== null) {
      // All results change their form together.
      const form = core.resultForm(results.map((result) => result.value), current.formPresses);
      const resultOptions = { ...formatOptions, form };
      resultTexts = results.map(({ symbol, value }) => ({
        symbol,
        text: formatted(value, resultOptions),
      }));
    }
    return {
      id,
      area,
      template,
      units,
      variables,
      index,
      values: values.map((value) => formatted(value, formatOptions)),
      results: resultTexts,
    };
  }

  // What the display shows while a root, logarithm or power asks for its value a: all units
  // with what is typed for a, where a starts in them and where the sign stands. Else null.
  function questionData(current) {
    if (current.question === null) {
      return null;
    }
    const { units, start, sign } = state.input.withAnswer(current.question, current.units);
    return { units, start, sign };
  }

  // Everything the ui shows, with the numbers already written as texts.
  function buildScreenData() {
    const current = store.getState();
    const { settings, memory } = current;
    // "auto" shows all digits, a number rounds the display to so many places.
    let places = null;
    if (settings.decimals !== 'auto') {
      places = settings.decimals;
    }
    const formatOptions = {
      numberFormat: settings.numberFormat,
      complexFormat: settings.complexFormat,
      angleMode: settings.angleMode,
      places,
      decimalMark: ui.texts.decimalMark,
      hexPrefix: ui.HEX_MARK,
    };
    const memorySet = memory.re !== 0 || memory.im !== 0;
    let memoryText = null;
    if (memorySet) {
      memoryText = formatted(memory, formatOptions);
    }
    return {
      units: current.units,
      cursor: current.cursor,
      // True right after "=": the next digit starts a new calculation.
      justEvaluated: current.justEvaluated,
      result: resultData(current, formatOptions),
      formula: formulaData(current, formatOptions),
      draftingFormula: current.draftingFormula,
      question: questionData(current),
      ownFormulas: current.formulas,
      angleMode: settings.angleMode,
      numberFormat: settings.numberFormat,
      complexFormat: settings.complexFormat,
      // The places that the display rounds to, or null.
      places,
      settings,
      recentConstants: current.recentConstants,
      // What the key Ans types, for its explanation.
      ans: formatted(ansOfKey(current), formatOptions),
      // Written in place of the unit "Ans" in the input line.
      inputAns: formatted(ansOfInput(current), formatOptions),
      memorySet,
      history: current.history.map((entry) => ({
        units: entry.units,
        text: formatted(entry.value, formatOptions),
        // Entries of older versions have none.
        angleMode: entry.angleMode ?? null,
        // What Ans was, if the entry uses it; null for entries without it.
        ansText: formatted(entry.ans, formatOptions),
      })),
      variables: core.VARIABLE_NAMES.map((name) => ({
        name,
        text: formatted(current.variables[name], formatOptions),
      })),
      memory: { name: core.MEMORY_NAME, text: memoryText },
    };
  }

  // Called at the start and after every change of the store.
  function render() {
    // First, because the decimal mark of the numbers depends on the language.
    screen.showLanguage(store.getState().settings.language);
    screen.render(buildScreenData());
  }

  store.subscribe(render);
  render();
})();
