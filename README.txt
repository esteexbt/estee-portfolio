ESTEE WORK — separated website files

Structure:
- index.html       = page structure/content
- css/style.css    = all styling
- js/main.js       = cursor + scroll reveal behavior
- assets/hero.jpg  = current hero image

QUICK EDITS

1) Move CREATIVE EXPERT down:
Open css/style.css and find:
.hero-copy{padding-top:16px;}
Change 16px to 8px, 20px, 24px, etc.

2) Change the hero image:
Replace assets/hero.jpg with your new image, keeping the filename hero.jpg.
Or change this in index.html:
src="assets/hero.jpg"

3) Custom cursor:
Open js/main.js. The cursor code is under the "Custom cursor" comment.
