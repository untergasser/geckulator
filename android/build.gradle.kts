/*
 * Geckulator - Android wrapper: build of the whole project
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: fixes the version of the Android Gradle Plugin for all modules. The plugin brings
 * the Kotlin compiler along.
 * Not here: how the app is built (app/build.gradle.kts).
 */
plugins {
  id("com.android.application") version "9.3.2" apply false
}
