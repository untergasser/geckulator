/*
 * Geckulator - Android wrapper: the one screen of the app
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: shows the web app in a WebView. The page comes from files inside the APK, links to
 * other addresses open in the browser or mail app, the page stays clear of the system bars,
 * and "back" closes an open view of the page or returns from a legal page before it leaves
 * the app.
 * Not here: the calculator (index.html, js/), colours and themes (res/values*), copying the
 * web files into the APK (app/build.gradle.kts).
 */
package com.geckulator.app

import android.annotation.SuppressLint
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.View
import android.view.ViewGroup
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.window.OnBackInvokedCallback
import android.window.OnBackInvokedDispatcher
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebMessageCompat
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature

// The page has this address, but every file of it comes from the APK.
private const val APP_ORIGIN = "https://" + WebViewAssetLoader.DEFAULT_DOMAIN
private const val START_PAGE = APP_ORIGIN + "/assets/www/index.html"

// The page reports its views with geckulatorApp.postMessage("view-open" or "view-closed").
private const val PAGE_OBJECT = "geckulatorApp"

// The page closes its open view when the Escape key is pressed.
private const val PRESS_ESCAPE =
  "document.body.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}))"

// Status bar, navigation bar and camera cutout.
private val SYSTEM_BARS =
  WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()

/** The one screen of the app: a WebView that shows the calculator. */
class MainActivity : Activity() {
  // Both are set in onCreate, before anything uses them.
  private lateinit var assetLoader: WebViewAssetLoader
  private lateinit var webView: WebView

  // True while the page shows one of its views: "back" then closes the view.
  private var viewOpen = false

  // Android 13 and newer send "back" to this callback. It exists while it is registered.
  private var backCallback: OnBackInvokedCallback? = null

  /**
   * Builds the screen and loads the page.
   * @param savedInstanceState not used: the page restores itself from its own storage
   */
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    WindowCompat.enableEdgeToEdge(window)
    keepNavigationButtonsVisible()
    assetLoader = WebViewAssetLoader.Builder()
      .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
      .build()
    webView = WebView(this)
    configureWebView()
    listenToPage()
    val content = FrameLayout(this)
    content.addView(webView)
    keepClearOfSystemBars(content)
    setContentView(content)
    // The keys of a connected keyboard go to the page right away.
    webView.requestFocus()
    webView.loadUrl(START_PAGE)
  }

  // Android 8.0 cannot draw dark navigation buttons, so its bar stays black.
  @Suppress("DEPRECATION")
  private fun keepNavigationButtonsVisible() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O_MR1) {
      window.navigationBarColor = Color.BLACK
    }
  }

  @SuppressLint("SetJavaScriptEnabled")
  private fun configureWebView() {
    val settings = webView.settings
    settings.javaScriptEnabled = true
    // The page keeps settings, history and own formulas in localStorage.
    settings.domStorageEnabled = true
    // The page gets its files from the asset loader only, never from the device.
    settings.allowFileAccess = false
    settings.allowContentAccess = false
    // The page sets its own sizes: the font size of the system would cut off the key labels.
    settings.textZoom = 100
    // No white flash before the page has drawn itself.
    webView.setBackgroundColor(getColor(R.color.window_background))
    webView.webViewClient = PageClient()
  }

  // Pads the content by the system bars and passes "no bars" on to the WebView: the page
  // pads by env(safe-area-inset-*) itself and must not do so a second time.
  private fun keepClearOfSystemBars(content: View) {
    ViewCompat.setOnApplyWindowInsetsListener(content) { view, insets ->
      val bars = insets.getInsets(SYSTEM_BARS)
      view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
      // The last line is what the listener returns.
      withoutSystemBars(insets)
    }
  }

  // Zero and not "consumed": only then the WebView is told about every change.
  private fun withoutSystemBars(insets: WindowInsetsCompat): WindowInsetsCompat {
    return WindowInsetsCompat.Builder(insets)
      .setInsets(SYSTEM_BARS, Insets.NONE)
      .setDisplayCutout(null)
      .build()
  }

  // Gives the page the object "geckulatorApp". A WebView too old for it gives none: "back"
  // then never closes a view.
  private fun listenToPage() {
    if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
      // Of all that comes with a message, only the message itself counts.
      val listener = WebViewCompat.WebMessageListener { _, message, _, _, _ ->
        onPageMessage(message)
      }
      WebViewCompat.addWebMessageListener(webView, PAGE_OBJECT, setOf(APP_ORIGIN), listener)
    }
  }

  // Called for geckulatorApp.postMessage(...) of the page. Only a text counts.
  private fun onPageMessage(message: WebMessageCompat) {
    if (message.type != WebMessageCompat.TYPE_STRING) {
      return
    }
    val text = message.data
    if (text == "view-open") {
      rememberView(true)
    } else if (text == "view-closed") {
      rememberView(false)
    }
  }

  // Remembers whether the page shows a view and adapts "back" to it.
  private fun rememberView(open: Boolean) {
    viewOpen = open
    updateBackGesture()
  }

  // Android 13 and newer ask the app about "back" only while a callback is registered. That
  // is the case while "back" has something to do inside the app; otherwise the system leaves
  // the app, with its own animation. Older versions always call onBackPressed().
  private fun updateBackGesture() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
      return
    }
    val needed = viewOpen || webView.canGoBack()
    val registered = backCallback
    if (needed && registered == null) {
      val callback = OnBackInvokedCallback { onBackPressed() }
      onBackInvokedDispatcher.registerOnBackInvokedCallback(
        OnBackInvokedDispatcher.PRIORITY_DEFAULT, callback)
      backCallback = callback
    } else if (!needed && registered != null) {
      onBackInvokedDispatcher.unregisterOnBackInvokedCallback(registered)
      backCallback = null
    }
  }

  /**
   * "Back": closes the open view of the page, else returns from a legal page to the page
   * before it, else leaves the app as the system does.
   */
  @Suppress("OVERRIDE_DEPRECATION", "DEPRECATION")
  override fun onBackPressed() {
    if (viewOpen) {
      webView.evaluateJavascript(PRESS_ESCAPE, null)
      // Closed at once, before the page reports it: a quick second "back" then leaves the
      // app. The page lets this Escape only close a view, never delete the input
      // (js/ui/keyboard.js).
      rememberView(false)
    } else if (webView.canGoBack()) {
      webView.goBack()
    } else {
      super.onBackPressed()
    }
  }

  /** Ends the page: one that lived on could overwrite what the next page stores. */
  override fun onDestroy() {
    val parent = webView.parent as ViewGroup
    parent.removeView(webView)
    webView.destroy()
    super.onDestroy()
  }

  // True for the pages inside the APK: the calculator and its legal pages.
  private fun isAppPage(address: Uri): Boolean {
    return address.scheme == "https" && address.host == WebViewAssetLoader.DEFAULT_DOMAIN
  }

  // Opens a web or mail address in the app that the user has for it. Other addresses, and
  // addresses that no app on the device opens, do nothing.
  private fun openOutside(address: Uri) {
    val scheme = address.scheme
    val webOrMail = scheme == "http" || scheme == "https" || scheme == "mailto"
    if (!webOrMail) {
      return
    }
    try {
      startActivity(Intent(Intent.ACTION_VIEW, address))
    } catch (noSuchApp: ActivityNotFoundException) {
      // Nothing to do: the link stays without effect.
    }
  }

  /**
   * Serves the pages from the APK and keeps every other address out of the WebView.
   * "inner": it uses the WebView and the asset loader of the screen it belongs to.
   */
  private inner class PageClient : WebViewClient() {
    /**
     * Called for every file that a page asks for.
     * @param view not used
     * @param request what is asked for
     * @return the file from the APK, or null: the request then fails, there is no internet
     */
    override fun shouldInterceptRequest(
      view: WebView?,
      request: WebResourceRequest,
    ): WebResourceResponse? {
      return assetLoader.shouldInterceptRequest(request.url)
    }

    /**
     * Called before the WebView follows a link.
     * @param view not used
     * @param request the address of the link
     * @return false for a page of the APK; true for the way back to the calculator and for
     *   all others, which open outside or not
     */
    override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest): Boolean {
      val address = request.url
      // The link of a legal page to the calculator goes back to it, the first page, instead
      // of loading it a second time: "back" then leaves the app from there.
      if (address.toString() == START_PAGE && webView.canGoBack()) {
        webView.goBackOrForward(-webView.copyBackForwardList().currentIndex)
        return true
      }
      if (isAppPage(address)) {
        return false
      }
      openOutside(address)
      return true
    }

    /**
     * Called when another page starts. It has no open view, and a legal page could not
     * report that: without this, "back" would go on pressing Escape.
     */
    override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
      rememberView(false)
    }

    /** Called when the WebView has gone to another page: "back" may now lead somewhere else. */
    override fun doUpdateVisitedHistory(view: WebView?, url: String?, isReload: Boolean) {
      updateBackGesture()
    }

    /**
     * Called when the process that draws the page has ended. Without this, Android would end
     * the whole app with it.
     * @param view not used
     * @param detail not used
     * @return true: handled, the screen is built again and loads the page again
     */
    override fun onRenderProcessGone(view: WebView?, detail: RenderProcessGoneDetail?): Boolean {
      recreate()
      return true
    }
  }
}
