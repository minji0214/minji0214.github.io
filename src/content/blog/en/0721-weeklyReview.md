---
title: "Weekly Retrospective — Third Week of July"
description: "Was that really the best solution? "
pubDate: "07 14 2024"
tags: ["주간회고"]
lang: "en"
---

![Untitled](https://prod-files-secure.s3.us-west-2.amazonaws.com/2fc50c45-d830-4bf0-a19c-122e444c1b64/a24cacee-63ec-470f-92b5-07a5ccf9d0ee/Untitled.png)

![Untitled](https://prod-files-secure.s3.us-west-2.amazonaws.com/2fc50c45-d830-4bf0-a19c-122e444c1b64/78b26f55-45d9-46db-955e-1302bdc49510/Untitled.png)

![Untitled](https://prod-files-secure.s3.us-west-2.amazonaws.com/2fc50c45-d830-4bf0-a19c-122e444c1b64/414b91d9-dd68-4982-a4d9-60c8c33ffd3e/Untitled.png)

[Differences between indexOf, findIndex, and find](https://velog.io/@wooya/indexOf-findIndex-find%EC%9D%98-%EC%B0%A8%EC%9D%B4)

### Researching mobile browser keyboard issues

--> As the focus shifts from the web toward mobile:
https://velog.io/@tmdan1346/모바일-브라우저에서-키보드의-높이-확인하기-detect-virtual-keyboard-open-using-javascript

https://charmming5.tistory.com/195

Should the current step also persist after a refresh??????

### Creating a new layout

The GNB and footer that used to be included in our default layout styles were removed this time, so I created a new layout component.
After applying it, a problem came up:
the existing theme was no longer being applied.
--> The theme had been included in the old layout.

- The old layout also had logic to render only after authstore had initialized.

-> I moved the theme outside the layout and added authstore initialization inside the layout.
--> One thing I wish I'd done better: initialization is shared logic, but each layout handles it separately. I should move that logic into authstore so it doesn't need to be handled in every layout.

Anyway, this month's goal is the Information Processing Engineer exam!!!!
Let's focus on what matters right now.
