// The white regions are the interactive parts of the coloring book.
// Coordinates use a single drawing space so each picture fits its sheet.
function gameColorScene(index) {
  const ink = '#304664';
  const target = name => `data-paint="${name}" role="button" tabindex="0" aria-label="${study.text(name,name)}"`;
  const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('');
  const sparkle = (x,y,s=1,color='#fff') => `
    <path class="book-glint" fill="${color}" transform="translate(${x} ${y}) scale(${s})"
      d="M0-15Q2-2 14 0Q2 2 0 15Q-2 2-14 0Q-2-2 0-15Z"/>`;
  const cloud = (x,y,s) => `
    <g transform="translate(${x} ${y}) scale(${s})" fill="#fff">
      <path class="book-cloud" d="M0 0C-24-6-13-36 6-32C7-64 53-70 63-39C82-52 102-32 99-20C120-27 126 0 103 0Z"/>
    </g>`;
  const eye = (x,y,r) => `
    <g transform="translate(${x} ${y}) scale(${r/10})" stroke="none">
      <g class="book-blink">
        <ellipse fill="#283a52" rx="10" ry="12"/>
        <circle fill="#fff" cx="-3.2" cy="-4.6" r="3.2"/>
        <circle fill="#9acde9" cx="3" cy="4.8" r="1.65"/>
      </g>
    </g>`;
  const fields = `
    <path fill="#bae7bc" d="M55 288Q163 184 388 309Q603 145 749 252L761 301L69 338Z"/>
    <path fill="#92d7ac" d="M60 306Q48 271 81 264Q74 218 118 226Q146 191 163 258Q201 257 188 303ZM639 315Q610 281 660 250Q643 196 687 206Q717 178 720 232Q756 204 751 261Q789 277 740 312Z"/>
    <path fill="#cdf0a1" d="M83 289Q243 228 487 291T719 256Q792 254 755 317Q818 389 566 396Q263 425 118 391Q-24 372 63 320Q13 304 83 289Z"/>
    <path fill="#b2e186" d="M45 316Q323 371 644 298Q744 279 761 311Q764 325 739 334Q788 336 786 355Q786 394 536 404Q53 420 29 361Q24 345 63 343Q20 335 45 316Z"/>
    <path fill="#a0d67c" d="M65 361Q217 413 641 378Q772 370 704 390Q632 406 328 407Q90 404 65 361Z"/>
    <g fill="#68bf84">
      ${[[93,322,1.2],[146,390,.7],[576,383,.8],[690,311,1.3],[193,293,.6],[734,365,.7],[315,382,.7],[413,336,1]].map(([x,y,s]) =>
        `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0Q-33-21-11-15L-2-5Q-16-49 6-9Q29-25 13-5Q7 0 0 0"/>`).join('')}
    </g>`;
  const daisy = (x,y,s) => `
    <g transform="translate(${x} ${y}) scale(${s})" fill="#fffdf3">
      <path d="M-1 0Q-4 19 6 31M2 25Q10 15 18 15Q16 25 2 25" stroke="#63be79" stroke-width="4"/>
      ${repeat(6,i => `<ellipse transform="rotate(${i*60+12})" cy="-10" rx="5.8" ry="9"/>`)}
      <circle r="7.5" fill="#ffb32d"/>
      <circle r="3" cx="-2" cy="-2" fill="#ffe473"/>
    </g>`;

  function garden() {
    return `
      ${cloud(103,107,.88)}${cloud(520,80,.54)}${fields}
      ${daisy(80,346,.9)}${daisy(113,346,.54)}${daisy(661,308,1.1)}${daisy(693,340,.63)}${daisy(514,359,.72)}
      ${sparkle(203,104,.93)}${sparkle(556,248,.7)}
      <g pointer-events="none">
        <path d="M47 243Q119 247 110 204C104 175 71 219 101 215Q122 211 135 184" fill="none" stroke="#6ca1b4" stroke-width="3" stroke-dasharray="4 9"/>
        <g class="book-bee" stroke="#5b4a48" stroke-width="3.6">
          <path d="M157 166C115 163 123 128 140 138L152 155C149 121 179 134 157 166Z" fill="#fff"/>
          <path d="M141 184L127 186L137 175" fill="#594848"/>
          <ellipse cx="157" cy="174" rx="25" ry="16" transform="rotate(-19 157 174)" fill="#ffd339"/>
          <path d="M145 161Q143 180 159 190L149 191Q137 184 137 168Z" fill="#754943"/>
          <circle cx="168" cy="169" r="3.7" stroke="none" fill="#473037"/>
          <ellipse cx="166" cy="178" rx="5" ry="3" stroke="none" fill="#ff9880"/>
        </g>
      </g>
      <ellipse cx="341" cy="369" rx="152" ry="19" fill="#7cb95f" opacity=".63"/>
      <g class="book-harvest">
        <g ${target('apple')}>
          <g class="book-object" stroke="${ink}" stroke-width="6">
            <path d="M327 163Q341 101 280 57Q287 40 307 46Q353 84 343 158Z" fill="#bc7551"/>
            <path d="M298 57Q320 75 328 97" fill="none" stroke="#eab582" stroke-width="4.5"/>
            <path class="book-tint" d="M338 147C274 117 203 128 196 212C191 288 240 375 300 370C318 369 329 356 355 364C433 397 488 290 481 211C474 135 410 116 357 141Q348 145 338 147Z"/>
            <path class="book-glaze" d="M461 173C482 303 406 376 355 350C318 332 287 399 220 293Q258 385 314 364Q332 351 356 361C428 390 509 247 461 173Z"/>
            <path d="M311 161Q340 177 364 161" fill="none" stroke-width="5"/>
            <g fill="none" stroke="#fff" stroke-width="15">
              <path d="M232 222Q234 179 270 171"/>
              <path d="M233 247l1 4" stroke-width="10"/>
            </g>
            <g class="book-light" stroke="none">${sparkle(418,198,1.28)}${sparkle(432,215,.58)}</g>
          </g>
        </g>
      </g>
      <g ${target('sun')}>
        <g class="book-object">
          <circle cx="637" cy="141" r="119" fill="transparent"/>
          <g class="book-rays" stroke="#ffae34" stroke-width="10">
            ${repeat(12,i => `<path transform="rotate(${30*i} 637 141)" d="M637 49V${i%2 ? 34 : 27}"/>`)}
          </g>
          <circle class="book-tint" cx="637" cy="141" r="78" stroke="${ink}" stroke-width="6"/>
          <path class="book-glaze" d="M563 152Q621 250 711 127C721 232 574 247 563 152"/>
          <path d="M586 111Q599 90 627 86" stroke="white" stroke-width="10" fill="none"/>
          <g fill="#ffa191"><ellipse cx="590" cy="157" rx="12" ry="8"/><ellipse cx="684" cy="157" rx="12" ry="8"/></g>
          ${eye(607,136,8.8)}${eye(666,136,8.8)}
          <path d="M618 154Q636 161 655 154C653 181 623 186 618 154" fill="#783743" stroke="#583245" stroke-width="4"/>
          <path d="M626 168Q638 162 648 168Q638 181 626 168" fill="#ff9a9c"/>
          <g class="book-light">${sparkle(686,111,.84)}</g>
        </g>
      </g>
      <g class="book-harvest">
        <g ${target('leaf')}>
          <rect x="338" y="4" width="167" height="124" rx="30" fill="transparent"/>
          <g class="book-object" stroke="${ink}" stroke-width="6">
            <path class="book-tint" d="M338 115C341 48 401 24 505 42C485 116 404 139 338 115Z"/>
            <path class="book-glaze" d="M349 115Q445 106 503 43Q476 140 349 115"/>
            <path d="M340 115Q389 71 459 59M400 77L417 87" stroke-width="4.8" fill="none"/>
            <path d="M377 65Q399 46 442 47" stroke="#fff" stroke-width="7" fill="none"/>
            <g class="book-light" stroke="none">${sparkle(462,73,.76)}</g>
          </g>
        </g>
      </g>`;
  }

  function bay() {
    return `
      ${cloud(76,113,.88)}${cloud(565,98,.98)}${cloud(432,147,.58)}
      <g stroke="#749abc" stroke-width="4" fill="none">
        <path d="M505 70q15-5 25 11q6-15 24-13M652 116q18-6 26 10q7-16 26-16M628 144q12-6 20 4q2-11 15-12"/>
      </g>
      <path d="M447 218Q603 121 691 191Q697 153 750 171L754 245L478 260Z" fill="#9ddcb9"/>
      <path fill="url(#book-water)" d="M37 224C60 184 116 225 155 202Q202 187 280 215Q497 200 566 206C628 212 681 174 746 201Q800 230 754 262Q824 295 755 325C817 400 587 410 375 404C195 401 19 401 42 342Q-7 321 55 279Q15 266 37 224"/>
      <g fill="none" stroke-width="5" stroke="#e0fcff">
        <path d="M50 238q15 9 30 0t30 0M69 318q16 7 32 0t32 0M94 359q12 6 24 0t24 0M375 347q15 9 30 0t30 0M245 368q15 9 30 0t30 0M591 381q17 5 29 0t30 0M675 207q12 6 24 0t24 0"/>
      </g>
      ${sparkle(183,356)}${sparkle(76,272,.68)}${sparkle(518,366,.64)}${sparkle(674,351,.67)}
      <g class="book-voyage">
        <g ${target('boat')}>
          <path d="M110 231L269 58L297 40V153H399L459 221L393 300L172 310Z" fill="transparent"/>
          <g class="book-object" stroke="${ink}" stroke-width="5.4">
            <path fill="#ffce74" d="M136 225Q205 169 262 68Q284 170 247 222Z"/>
            <path fill="#fff6e5" stroke="none" d="M208 146L238 114L266 163L256 199Z"/>
            <path fill="none" d="M136 225Q205 169 262 68Q284 170 247 222Z"/>
            <rect x="283" y="42" width="14" height="210" rx="6" fill="#cc8752"/>
            <circle cx="290" cy="33" r="12" fill="#ffbd33"/>
            <path d="M170 223L170 238M253 224L288 239" fill="none" stroke-width="3.5"/>
            <g class="book-bear" transform="translate(0 -12)" stroke-width="4.4">
              <circle cx="333" cy="172" r="16" fill="#d68f57"/>
              <circle cx="407" cy="170" r="16" fill="#d68f57"/>
              <path fill="#ffcb85" d="M338 248C299 193 328 162 369 162C411 162 439 197 405 248Z"/>
              <ellipse cx="372" cy="215" rx="21" ry="16" fill="#fff1cb" stroke="none"/>
              ${eye(346,198,5.6)}${eye(394,198,5.6)}
              <ellipse cx="372" cy="209" rx="7" ry="5" fill="#473852" stroke="none"/>
              <path d="M364 217q4 6 8 0q6 5 9 0" fill="none" stroke-width="3"/>
            </g>
            <path class="book-tint" d="M104 225Q267 246 463 214Q426 299 378 315Q271 328 163 315Q128 300 104 225Z"/>
            <path class="book-glaze" d="M130 276Q147 304 175 304Q383 319 439 253Q402 317 365 314Q253 327 163 312Q137 296 130 276"/>
            <path d="M97 218Q283 240 469 207Q482 218 469 224Q303 257 98 235Q89 230 97 218" fill="#ffac51"/>
            <path d="M109 225Q259 242 398 224" stroke="#ffe4a2" stroke-width="4.4" fill="none"/>
            ${[181,268,355].map((x,i)=>`
              <g transform="translate(${x} ${i===2?269:276})" stroke-width="4.2">
                <circle r="18" fill="#ffe694"/><circle r="11" fill="#87deff" stroke-width="3.5"/>
                <path d="M-5-2L-2-5" stroke="#fff"/>
              </g>`).join('')}
            <g class="book-light" stroke="none">${sparkle(221,269,.8)}${sparkle(395,248,.76)}</g>
          </g>
        </g>
        <g ${target('flag')} transform="translate(0 -9)">
          <rect x="298" y="14" width="170" height="130" rx="16" fill="transparent"/>
          <g class="book-object">
            <path class="book-tint" stroke="${ink}" stroke-width="6" d="M298 46C367 9 409 94 469 50L461 128C415 174 353 92 298 126Z"/>
            <path class="book-glaze" d="M299 121C354 72 409 149 460 112L458 127C403 168 356 90 299 121"/>
            <path d="M320 58Q339 53 373 65" stroke="#fff" fill="none" stroke-width="9"/>
            <g class="book-light">${sparkle(424,96)}</g>
          </g>
        </g>
      </g>
      <path fill="#59bee9" d="M88 303C125 292 124 331 203 313Q232 306 248 311Q305 322 338 308Q372 292 405 303Q431 314 461 301L453 320Q420 340 296 336Q113 345 88 303"/>
      <path fill="none" stroke="#fff" stroke-width="6" d="M91 303C125 292 124 331 203 313Q232 306 248 311Q305 322 338 308Q372 292 405 303Q431 314 461 301"/>
      <g fill="#b4f4ff" stroke="#fff" stroke-width="3.5">
        <circle class="book-bubble" cx="477" cy="226" r="9"/>
        <circle class="book-bubble" cx="497" cy="200" r="14"/>
        <circle class="book-bubble" cx="466" cy="166" r="6"/>
      </g>
      <g ${target('fish')}>
        <g class="book-swim">
          <g class="book-object" stroke="${ink}" stroke-width="5.5">
            <path fill="#ffc24c" d="M554 217Q595 157 633 192Q611 209 622 233ZM561 318Q592 347 621 338L608 302"/>
            <path fill="none" stroke="#dd8139" stroke-width="4" d="M583 206L590 198M601 210L605 203"/>
            <path class="book-tint" d="M665 258C689 228 724 224 734 234Q733 259 711 276Q730 293 730 319Q698 331 668 295Z"/>
            <path class="book-tint" d="M490 262C503 204 603 178 681 273C618 363 524 338 494 284Q507 280 504 273Q493 271 490 262Z"/>
            <path class="book-glaze" d="M502 289Q563 351 675 271Q595 372 502 289"/>
            <path fill="#ffcb5a" d="M576 270Q631 235 620 286Q601 309 576 270Z"/>
            <path fill="none" d="M498 281Q525 295 538 275" stroke-width="4"/>
            <ellipse cx="547" cy="275" rx="10" ry="6" fill="#ffae8e" stroke="none"/>
            ${eye(530,250,10)}
            <path fill="none" d="M560 230Q577 225 587 229" stroke="white" stroke-width="8"/>
            <g class="book-light" stroke="none">${sparkle(635,267,.84)}</g>
          </g>
        </g>
      </g>`;
  }

  function meadow() {
    return `
      ${cloud(333,105,.78)}${cloud(712,104,.39)}${fields}
      ${sparkle(64,132,.82)}${sparkle(450,82,.78)}${sparkle(705,218,.93)}
      <path d="M373 210Q472 226 457 184C439 153 407 196 452 202Q502 206 510 172" fill="none" stroke-width="3" stroke="#89b2c6" stroke-dasharray="5 10"/>
      <ellipse cx="216" cy="369" rx="76" ry="11" fill="#7cbd6d"/>
      <g ${target('flower')}>
        <g class="book-bloom" stroke="${ink}" stroke-width="5.6">
          <path d="M212 194Q221 300 205 356Q212 371 225 360Q240 256 237 193" fill="#80ce66"/>
          <path fill="#67c984" d="M216 338Q130 361 112 273Q187 254 216 338ZM231 317Q283 327 308 258Q242 244 231 317Z"/>
          <path d="M152 296L215 339M233 315L279 278" stroke-width="4.5" fill="none"/>
          <g class="book-object">
            ${repeat(8,i=>`<g transform="rotate(${i*45} 219 143)">
              <path class="book-tint" d="M219 143C202 120 151 31 219 23C287 32 237 121 219 143Z"/>
              <path class="book-glaze" d="M226 130Q234 99 253 63Q249 99 226 130Z"/>
              <path stroke="white" stroke-width="8" d="M199 56Q201 42 215 40" fill="none"/>
            </g>`)}
            <circle cx="219" cy="143" r="52" fill="#ffcc42"/>
            <path d="M177 150Q211 204 265 134Q262 186 217 188Q181 185 177 150" fill="#ffb137" stroke="none"/>
            <path stroke="#ffef9a" stroke-width="7" d="M191 118Q199 107 215 105" fill="none"/>
            ${eye(199,141,5.7)}${eye(239,141,5.7)}
            <path fill="none" stroke-width="4" d="M208 151Q219 165 231 151"/>
            <g fill="#ff907a" stroke="none"><ellipse cx="189" cy="154" rx="8" ry="5"/><ellipse cx="249" cy="154" rx="8" ry="5"/></g>
            <g class="book-light" stroke="none">${sparkle(159,86,.91)}${sparkle(304,148,1.01)}</g>
          </g>
        </g>
      </g>
      <g ${target('butterfly')}>
        <g class="book-flutter">
          <g transform="translate(588 125) rotate(-10)">
            <g class="book-object" stroke="${ink}" stroke-width="5.4">
              ${[1,-1].map(side=>`
                <g transform="scale(${side} 1)">
                  <path class="book-tint" d="M2-2C43-89 134-129 112-41Q106-5 76 9C121 46 78 94 42 78Q16 65 2 26Z"/>
                  <path d="M11 15Q35 7 76 9" fill="none" stroke-width="4.5"/>
                  <path d="M42-21Q57-56 88-57Q94-28 42-21" fill="#ffbdda" stroke-width="4"/>
                  <circle cx="60" cy="45" r="13" fill="#ffd75a" stroke-width="4"/>
                  <circle cx="84" cy="-13" r="5.6" fill="#91dbee" stroke="none"/>
                  <path d="M5-16Q4-48 24-58" fill="none" stroke-width="4"/>
                  <circle cx="24" cy="-58" r="5" fill="${ink}" stroke-width="3"/>
                </g>`).join('')}
              <ellipse cy="22" rx="13" ry="38" fill="#ffa34d"/>
              <path d="M-12 20L12 20M-10 37L10 37" stroke-width="4.2"/>
              <circle r="21" cy="-9" fill="#ffda7b"/>
              ${eye(-8,-11,3.4)}${eye(8,-11,3.4)}
              <path d="M-5-3Q0 2 5-3" fill="none" stroke-width="2.6"/>
              <g class="book-light" stroke="none">${sparkle(-101,-44,.76)}${sparkle(42,28,.59)}</g>
            </g>
          </g>
        </g>
      </g>
      <ellipse cx="461" cy="372" rx="159" ry="14" fill="#7fb965"/>
      <g ${target('snail')}>
        <rect x="309" y="205" width="316" height="175" fill="none" pointer-events="none"/>
        <g class="book-snail">
          <g class="book-object" stroke="${ink}" stroke-width="5.6">
            <g class="book-stalks">
              <path d="M343 300Q342 276 330 261M382 302Q385 280 394 261" stroke-width="8" fill="none"/>
              <circle cx="329" cy="254" r="17" fill="#fff"/>
              <circle cx="395" cy="254" r="17" fill="#fff"/>
              ${eye(324,251,8)}${eye(391,251,8)}
            </g>
            <path fill="#ffe398" d="M421 330Q394 332 394 311C390 266 322 280 321 320C320 371 365 375 425 374L582 374Q616 370 617 352C602 367 553 344 538 326Z"/>
            <path fill="#ffc975" stroke="none" d="M347 357Q399 368 514 354L593 362Q581 379 405 370Q365 369 347 357"/>
            <path d="M341 319Q352 338 367 318" stroke-width="4.4" fill="none"/>
            <ellipse cx="377" cy="314" rx="8" ry="5" fill="#ff9e84" stroke="none"/>
            <path class="book-tint" d="M432 349C372 268 442 193 509 221C561 237 574 322 541 350Q486 364 432 349Z"/>
            <path class="book-glaze" d="M438 346Q543 366 548 266Q567 317 539 347Q494 361 438 346"/>
            <path d="M513 353C574 232 420 206 430 297C436 346 506 338 499 292C495 270 463 270 463 295Q463 306 474 304" fill="none" stroke-width="5.2"/>
            <path d="M429 252Q445 229 476 228" stroke="#fff" stroke-width="8" fill="none"/>
            <g class="book-light" stroke="none">${sparkle(537,292,.87)}${sparkle(526,271,.44)}</g>
          </g>
        </g>
      </g>`;
  }

  return `<svg class="book-scene" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 430" width="100%" height="100%"
    stroke-linejoin="round" stroke-linecap="round" lang="${study.code}">
    <defs>
      <linearGradient id="book-sky" x2="0" y2="1">
        <stop stop-color="#cbf2ff"/><stop offset=".9" stop-color="#f1fcfa"/>
      </linearGradient>
      <linearGradient id="book-water" x2=".1" y2="1">
        <stop stop-color="#72dfe9"/><stop offset="1" stop-color="#57aef0"/>
      </linearGradient>
    </defs>
    <path fill="url(#book-sky)" d="M60 304Q13 271 50 220C9 170 41 112 79 107Q61 37 164 49Q271-9 376 48Q478 0 564 50Q657-4 710 59Q792 76 750 156Q783 166 748 247L718 330L75 342Z"/>
    ${[garden,bay,meadow][index]()}
  </svg>`;
}
