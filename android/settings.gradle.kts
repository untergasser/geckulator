/*
 * Geckulator - Android wrapper: settings of the build
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: names the build, its one module and the two servers that the build tools and the
 * libraries come from.
 * Not here: the version of the build tools (build.gradle.kts) and of the libraries
 * (app/build.gradle.kts).
 */
pluginManagement {
  repositories {
    google()
    mavenCentral()
  }
}

dependencyResolutionManagement {
  // A module must not add servers of its own.
  repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
  repositories {
    google()
    mavenCentral()
  }
}

rootProject.name = "Geckulator"
include(":app")
