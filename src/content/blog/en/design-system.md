---
title: "Let's Build a Design System (Work in Progress)"
description: "Was that really the best solution?"
pubDate: "07 14 2024"
tags: ["FE"]
lang: "en"
---

- Course materials
  [https://byeongjinkang.notion.site/Storybook-b3091ea1d2604808b3b7e2c2bc2c50f6](https://www.notion.so/Storybook-b3091ea1d2604808b3b7e2c2bc2c50f6?pvs=21)
- Design system examples
  [Human Interface Guidelines | Apple Developer Documentation](https://developer.apple.com/design/human-interface-guidelines/)
  [Material Design](https://m2.material.io/design/iconography/system-icons.html#design-principles)
- Initial setup
  Vite: chosen because it's the simplest
  Tailwind: chosen so I can learn how to use it too

  ```jsx
  npm create vite@latest

  ```

  Storybook
  [Install Storybook • Storybook docs](https://storybook.js.org/docs/get-started/install)
  Additional configuration for each bundler
  [Vite • Storybook docs](https://storybook.js.org/docs/builders/vite)
  Tailwind
  [Install Tailwind CSS with Vite - Tailwind CSS](https://tailwindcss.com/docs/guides/vite)

[tailwind css](https://www.notion.so/tailwind-css-1490d1f995c14838bf69ef91a407bd69?pvs=21)

[Storybook](https://www.notion.so/ff42407c1e4a4141aeaf53b8ebbd2a8e?pvs=21)

htmlFor

Set htmlFor to the input's ID or name to associate it with the input.

[Chromatic and Storybook CI/CD](https://www.notion.so/chromatic-CI-CD-0c99c78a7a824092b54fcbca299c44ac?pvs=21)

[Web accessibility](https://www.notion.so/4ed19391a8d944c490cd8ffcd8649c91?pvs=21)

[Test runner](https://www.notion.so/171d3c98f9c8402eb022e7c2127e5269?pvs=21)

[Interaction tests](https://www.notion.so/462c5a5bfad44e428290585c9bb5a3a4?pvs=21)

Tests that aren't really necessary: coverage tests / snapshot tests — difficult to configure and maintain, and incompatible with recent versions.

Officially deprecated tests

E2E tests: use Cypress.

[Publishing an npm package](https://www.notion.so/Npm-package-ebffb48e6c1d4e85a4a4182c8a6b3462?pvs=21)
