---
title: "Yarn Berry, a Tasty Berry"
description: "Moving from Yarn to Yarn 2"
pubDate: "11 10 2023"
tags: ["FE"]
lang: "en"
---

These are the things I learned while setting up a project with Yarn Berry.

1. Setting up Next with Yarn Berry

- **Why use it?**

  - Zero-install: manage dependencies through Git.
  - Address node_modules drawbacks: eliminate phantom dependencies and prevent duplicate installations.

- **How to install it**

  After installing Next.js with TypeScript:

  - Remove the existing node_modules folder and package.lock.json file.

  ```bash
  rm -rf node_modules
  rm -rf package.lock.json
  ```

  - Switch to Yarn Berry.

  ```bash
  yarn set version berry
  ```

  This creates a yarnrc.yml file and yarn-(version).cjs inside the .yarn folder.

  - To use PnP, change nodeLinker in .yarnrc.yml from node_modules to pnp.

  ```bash
  nodeLinker: pnp
  ```

  - Run yarn install.

  ```bash
  yarn install
  ```

  - Add these to .gitignore (important!).

  ```bash
  .yarn/*
  !.yarn/cache
  !.yarn/patches
  !.yarn/plugins
  !.yarn/releases
  !.yarn/sdks
  !.yarn/versions
  ```

- **References**

  [[Yarn Berry + VS Code] Applying Yarn Berry, including VS Code settings](https://kimyanglogging.tistory.com/8)

  [Trying PnP (Plug'n'Play) with Yarn 2 and TypeScript](https://velog.io/@altmshfkgudtjr/yarn2와-함께-Plug-n-Play를-적용해보자)

  Configuration:

  [Settings (.yarnrc.yml) | Yarn](https://yarnpkg.com/configuration/yarnrc)

- **Other notes**
  @Moldy (몰디): ESLint and Prettier need configuration.
  Yarn Berry's Plug'n'Play approach caused an error where the IDE couldn't find the ESLint file.
  (VS Code requires installing the SDK.)
  [Using WebStorm Actions on Save with Yarn Berry (Prettier, ESLint)](https://memostack.tistory.com/287)
  [JetBrains issue WEB-57519](https://youtrack.jetbrains.com/issue/WEB-57519)

### My question

Why install node_modules only to remove it again?

Can't we set it up correctly from the start??

That's how I discovered...

[Creating a Next.js project with Yarn 2](https://velog.io/@juunini/yarn2로-next.js-프로젝트-만들기)

We can use Next.js manual setup.

That saves the time spent installing node_modules.

Were there any downsides to Yarn Berry here?

Are there options besides Yarn Berry?

There is pnpm.

[Three reasons we moved from Yarn to pnpm](https://engineering.ab180.co/stories/yarn-to-pnpm)
