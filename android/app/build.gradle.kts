/*
 * Geckulator - Android wrapper: build of the app
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: builds the app that shows the web app from files inside the APK. Every build copies
 * the web files and the launcher icon from the folder above into the build folder, and the
 * version name is the one of ../package.json.
 * Not here: copies of web files or icons (they exist only in the build folder), the service
 * worker (the app needs no offline copy), signing for release.
 */
import groovy.json.JsonSlurper
import javax.inject.Inject

plugins {
  id("com.android.application")
}

// The web app is the folder above android/.
val webAppDir = rootProject.layout.projectDirectory.dir("..")

// What the page needs. service-worker.js is deliberately not in this list.
val webAppParts = listOf(
  "index.html", "style.css", "manifest.webmanifest", "js/**", "lib/**", "icons/**", "legal/**",
)

android {
  namespace = "com.geckulator.app"
  compileSdk = 36

  defaultConfig {
    applicationId = "com.geckulator.app"
    minSdk = 26
    targetSdk = 36
    versionCode = 1
    versionName = readVersion(webAppDir.file("package.json").asFile)
  }

  compileOptions {
    sourceCompatibility = JavaVersion.VERSION_17
    targetCompatibility = JavaVersion.VERSION_17
  }
}

dependencies {
  // Serves the page from the APK (WebViewAssetLoader) and receives the messages of the page.
  implementation("androidx.webkit:webkit:1.18.0")
  // Window insets on every Android version. 1.19.0 and newer need compileSdk 37.
  implementation("androidx.core:core:1.18.0")
}

// Every kind of build (debug, release) gets its own copy of the web app and of the icon.
androidComponents {
  onVariants(selector().all()) { variant ->
    val kind = capitalized(variant.name)

    val copyWebApp = tasks.register<CopyWebAppTask>("copy${kind}WebApp") {
      webFiles.from(webAppDir)
      webFiles.include(webAppParts)
    }
    // Makes the folder a part of "assets" and runs the task before the assets are merged.
    val assets = checkNotNull(variant.sources.assets) { "The build has no assets" }
    assets.addGeneratedSourceDirectory(copyWebApp, CopyWebAppTask::outputDirectory)

    val copyLauncherIcon = tasks.register<CopyLauncherIconTask>("copy${kind}LauncherIcon") {
      icon.set(webAppDir.file("icons/icon-192.png"))
    }
    val resources = checkNotNull(variant.sources.res) { "The build has no resources" }
    resources.addGeneratedSourceDirectory(copyLauncherIcon, CopyLauncherIconTask::outputDirectory)
  }
}

// "debug" becomes "Debug", for the name of a task.
fun capitalized(name: String): String {
  return name.substring(0, 1).uppercase() + name.substring(1)
}

// Reads the version of the web app from its package.json.
fun readVersion(packageJson: File): String {
  val content = JsonSlurper().parse(packageJson) as Map<*, *>
  val version = content["version"]
  if (version !is String || version.isEmpty()) {
    throw GradleException("$packageJson: no \"version\" found")
  }
  return version
}

/**
 * Copies the files of the web app into a folder that the build puts into the APK as assets.
 * The page is then served from there as www/index.html.
 */
abstract class CopyWebAppTask : DefaultTask() {
  // The files to copy. Each keeps its path below the folder of the web app.
  @get:InputFiles
  @get:PathSensitive(PathSensitivity.RELATIVE)
  abstract val webFiles: ConfigurableFileTree

  // Set by the Android Gradle Plugin to a folder inside app/build.
  @get:OutputDirectory
  abstract val outputDirectory: DirectoryProperty

  @get:Inject
  abstract val fileOperations: FileSystemOperations

  @TaskAction
  fun copy() {
    val source = webFiles
    val target = outputDirectory.dir("www")
    // "sync" also removes what is no longer a part of the web app.
    fileOperations.sync {
      from(source)
      into(target)
    }
  }
}

/**
 * Copies the icon of the web app into a folder that the build puts into the APK as
 * resources, under the name that AndroidManifest.xml asks for: @mipmap/ic_launcher.
 */
abstract class CopyLauncherIconTask : DefaultTask() {
  // The icon with 192 pixels: the size of a launcher icon on the densest screens (xxxhdpi).
  @get:InputFile
  @get:PathSensitive(PathSensitivity.NONE)
  abstract val icon: RegularFileProperty

  // Set by the Android Gradle Plugin to a folder inside app/build.
  @get:OutputDirectory
  abstract val outputDirectory: DirectoryProperty

  @get:Inject
  abstract val fileOperations: FileSystemOperations

  @TaskAction
  fun copy() {
    val source = icon
    val target = outputDirectory.dir("mipmap-xxxhdpi")
    fileOperations.sync {
      from(source)
      into(target)
      rename { "ic_launcher.png" }
    }
  }
}
