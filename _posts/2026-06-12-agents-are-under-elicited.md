---
date: 2026-06-16
permalink: /2026/06/12/agents-are-under-elicited.html
title: "Agents are under-elicited: A case study in optimization tasks"
description: "In this post, we study which general prompt and scaffold methods can improve performance in these LLM optimization settings, by intervening via prompt elicitation and scaffolds. We show that our methods roughly double performance by affecting how much models use their resources and how effective they are per resource."
authors:
  - Uzay Girit
  - Kaivalya Hariharan
  - Leni Shor
  - Rowan Huang
primary_author: Uzay Girit
author_note: '*Primary author. Correspondence: <a href="mailto:uzay@fulcrum.inc">uzay@fulcrum.inc</a>'
charts: true
research: true
---

<style>
html { scroll-behavior: smooth; }
figure[id] { scroll-margin-top: 2rem; }
</style>

> *"Knowing is not enough; we must apply. Willing is not enough; we must do."*
>
> — Johann Wolfgang von Goethe

At Fulcrum Research, we study the performance and behavior of long-horizon agents. In our [previous post]({% post_url 2026-06-09-inverse-rubric-optimization %}), we introduced inverse rubric optimization (IRO): tasks where an agent must learn the preferences of a black-box judge under a label budget. These are LLM optimization tasks - where an agent iteratively optimizes a metric.

In this post, we study which general prompt and scaffold methods can improve performance in these LLM optimization settings, by intervening via prompt elicitation and scaffolds. We show that our methods roughly double performance by affecting how much models use their resources *and* how effective they are per resource. 

**This case study suggests agents are *under-elicited* by default, and simple methods can exploit this to yield substantial gains.**

<figure id="fig1-animated" class="diagram" style="margin: 2.5rem auto; text-align: center;">
<svg viewBox="0 0 640 628" width="100%" style="max-width:640px" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Elicitation budget curve and train-vs-labels trajectory" font-family="'Iosevka', ui-monospace, monospace">
<text x="343" y="14" text-anchor="middle" font-size="14.5" fill="#333" font-weight="700">Elicitation ~doubles score at every budget</text>
<line x1="62" y1="260.0" x2="624" y2="260.0" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="264.0" text-anchor="end" font-size="12.5" fill="#333">0.00</text>
<line x1="62" y1="201.5" x2="624" y2="201.5" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="205.5" text-anchor="end" font-size="12.5" fill="#333">0.25</text>
<line x1="62" y1="143.0" x2="624" y2="143.0" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="147.0" text-anchor="end" font-size="12.5" fill="#333">0.50</text>
<line x1="62" y1="84.5" x2="624" y2="84.5" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="88.5" text-anchor="end" font-size="12.5" fill="#333">0.75</text>
<line x1="62" y1="26.0" x2="624" y2="26.0" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="30.0" text-anchor="end" font-size="12.5" fill="#333">1.00</text>
<line x1="93.1" y1="26" x2="93.1" y2="260" stroke="#333" stroke-opacity="0.08"/>
<text x="93.1" y="278" text-anchor="middle" font-size="12.5" fill="#333">100</text>
<line x1="342.3" y1="26" x2="342.3" y2="260" stroke="#333" stroke-opacity="0.08"/>
<text x="342.3" y="278" text-anchor="middle" font-size="12.5" fill="#333">1k</text>
<line x1="591.5" y1="26" x2="591.5" y2="260" stroke="#333" stroke-opacity="0.08"/>
<text x="591.5" y="278" text-anchor="middle" font-size="12.5" fill="#333">10k</text>
<line x1="62" y1="26" x2="62" y2="260" stroke="#333" stroke-width="1.5"/>
<line x1="62" y1="260" x2="624" y2="260" stroke="#333" stroke-width="1.5"/>
<text x="343" y="294" text-anchor="middle" font-size="13.5" fill="#333">label budget</text>
<text x="13" y="143" text-anchor="middle" font-size="13.5" fill="#333" transform="rotate(-90 13 143)">eval score</text>
<path d="M93.1,222.8 L342.3,162.9 L591.5,149.6" fill="none" stroke="#777" stroke-width="2.8" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" values="1;0" dur="1.6s" begin="0.0s" fill="freeze" calcMode="spline" keySplines="0.4 0 0.2 1" keyTimes="0;1"/></path>
<g opacity="0"><animate attributeName="opacity" values="0;1" dur="0.35s" begin="1.7s" fill="freeze"/>
<line x1="93.1" y1="213.9" x2="93.1" y2="231.7" stroke="#777" stroke-width="1.4"/>
<line x1="89.1" y1="213.9" x2="97.1" y2="213.9" stroke="#777" stroke-width="1.4"/>
<line x1="89.1" y1="231.7" x2="97.1" y2="231.7" stroke="#777" stroke-width="1.4"/>
<circle cx="93.1" cy="222.8" r="4" fill="#777"/>
</g>
<g opacity="0"><animate attributeName="opacity" values="0;1" dur="0.35s" begin="1.7s" fill="freeze"/>
<line x1="342.3" y1="154.0" x2="342.3" y2="171.8" stroke="#777" stroke-width="1.4"/>
<line x1="338.3" y1="154.0" x2="346.3" y2="154.0" stroke="#777" stroke-width="1.4"/>
<line x1="338.3" y1="171.8" x2="346.3" y2="171.8" stroke="#777" stroke-width="1.4"/>
<circle cx="342.3" cy="162.9" r="4" fill="#777"/>
</g>
<g opacity="0"><animate attributeName="opacity" values="0;1" dur="0.35s" begin="1.7s" fill="freeze"/>
<line x1="591.5" y1="136.4" x2="591.5" y2="162.7" stroke="#777" stroke-width="1.4"/>
<line x1="587.5" y1="136.4" x2="595.5" y2="136.4" stroke="#777" stroke-width="1.4"/>
<line x1="587.5" y1="162.7" x2="595.5" y2="162.7" stroke="#777" stroke-width="1.4"/>
<circle cx="591.5" cy="149.6" r="4" fill="#777"/>
</g>
<path d="M93.1,176.0 L342.3,102.8 L591.5,61.3" fill="none" stroke="#1a6e77" stroke-width="2.8" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" values="1;0" dur="1.6s" begin="0.0s" fill="freeze" calcMode="spline" keySplines="0.4 0 0.2 1" keyTimes="0;1"/></path>
<g opacity="0"><animate attributeName="opacity" values="0;1" dur="0.35s" begin="1.7s" fill="freeze"/>
<line x1="93.1" y1="159.1" x2="93.1" y2="192.8" stroke="#1a6e77" stroke-width="1.4"/>
<line x1="89.1" y1="159.1" x2="97.1" y2="159.1" stroke="#1a6e77" stroke-width="1.4"/>
<line x1="89.1" y1="192.8" x2="97.1" y2="192.8" stroke="#1a6e77" stroke-width="1.4"/>
<circle cx="93.1" cy="176.0" r="4" fill="#1a6e77"/>
</g>
<g opacity="0"><animate attributeName="opacity" values="0;1" dur="0.35s" begin="1.7s" fill="freeze"/>
<line x1="342.3" y1="95.3" x2="342.3" y2="110.2" stroke="#1a6e77" stroke-width="1.4"/>
<line x1="338.3" y1="95.3" x2="346.3" y2="95.3" stroke="#1a6e77" stroke-width="1.4"/>
<line x1="338.3" y1="110.2" x2="346.3" y2="110.2" stroke="#1a6e77" stroke-width="1.4"/>
<circle cx="342.3" cy="102.8" r="4" fill="#1a6e77"/>
</g>
<g opacity="0"><animate attributeName="opacity" values="0;1" dur="0.35s" begin="1.7s" fill="freeze"/>
<line x1="591.5" y1="49.9" x2="591.5" y2="72.8" stroke="#1a6e77" stroke-width="1.4"/>
<line x1="587.5" y1="49.9" x2="595.5" y2="49.9" stroke="#1a6e77" stroke-width="1.4"/>
<line x1="587.5" y1="72.8" x2="595.5" y2="72.8" stroke="#1a6e77" stroke-width="1.4"/>
<circle cx="591.5" cy="61.3" r="4" fill="#1a6e77"/>
</g>
<line x1="74" y1="42" x2="96" y2="42" stroke="#1a6e77" stroke-width="2.8"/><text x="102" y="46" font-size="13.5" fill="#1a6e77" font-weight="700">elicited</text>
<line x1="74" y1="59" x2="96" y2="59" stroke="#777" stroke-width="2.8"/><text x="102" y="63" font-size="13.5" fill="#777" font-weight="700">baseline</text>
<text x="343" y="342" text-anchor="middle" font-size="14.5" fill="#333" font-weight="700">Elicitation makes agents use more resources more efficiently</text>
<line x1="62" y1="586.0" x2="624" y2="586.0" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="590.0" text-anchor="end" font-size="13" fill="#333">0.00</text>
<line x1="62" y1="528.0" x2="624" y2="528.0" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="532.0" text-anchor="end" font-size="13" fill="#333">0.25</text>
<line x1="62" y1="470.0" x2="624" y2="470.0" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="474.0" text-anchor="end" font-size="13" fill="#333">0.50</text>
<line x1="62" y1="412.0" x2="624" y2="412.0" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="416.0" text-anchor="end" font-size="13" fill="#333">0.75</text>
<line x1="62" y1="354.0" x2="624" y2="354.0" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="358.0" text-anchor="end" font-size="13" fill="#333">1.00</text>
<line x1="74.4" y1="354" x2="74.4" y2="586" stroke="#333" stroke-opacity="0.1"/>
<text x="74.4" y="604" text-anchor="middle" font-size="13" fill="#333">100</text>
<line x1="155.7" y1="354" x2="155.7" y2="586" stroke="#333" stroke-opacity="0.1"/>
<text x="155.7" y="604" text-anchor="middle" font-size="13" fill="#333">200</text>
<line x1="263.3" y1="354" x2="263.3" y2="586" stroke="#333" stroke-opacity="0.04"/>
<line x1="344.7" y1="354" x2="344.7" y2="586" stroke="#333" stroke-opacity="0.1"/>
<text x="344.7" y="604" text-anchor="middle" font-size="13" fill="#333">1k</text>
<line x1="426.0" y1="354" x2="426.0" y2="586" stroke="#333" stroke-opacity="0.1"/>
<text x="426.0" y="604" text-anchor="middle" font-size="13" fill="#333">2k</text>
<line x1="533.6" y1="354" x2="533.6" y2="586" stroke="#333" stroke-opacity="0.04"/>
<line x1="615.0" y1="354" x2="615.0" y2="586" stroke="#333" stroke-opacity="0.10"/>
<text x="615.0" y="604" text-anchor="middle" font-size="13" fill="#333">10k</text>
<line x1="62" y1="354" x2="62" y2="586" stroke="#333" stroke-width="1.5"/>
<line x1="62" y1="586" x2="624" y2="586" stroke="#333" stroke-width="1.5"/>
<text x="343" y="622" text-anchor="middle" font-size="13.5" fill="#333">labels used (log scale)</text>
<text x="13" y="470" text-anchor="middle" font-size="13.5" fill="#333" transform="rotate(-90 13 470)">latest train score</text>
<g opacity="0"><animate attributeName="opacity" values="0;1" dur="0.35s" begin="3.12s" fill="freeze"/><line x1="62" y1="476.4" x2="624" y2="476.4" stroke="#777" stroke-width="1.4" stroke-dasharray="6 5" stroke-opacity="0.75"/><text x="620.0" y="472.4" text-anchor="end" font-size="11.5" fill="#777">eval 0.47</text></g>
<g opacity="0"><animate attributeName="opacity" values="0;1" dur="0.35s" begin="3.12s" fill="freeze"/><line x1="62" y1="389.0" x2="624" y2="389.0" stroke="#1a6e77" stroke-width="1.4" stroke-dasharray="6 5" stroke-opacity="0.75"/><text x="620.0" y="385.0" text-anchor="end" font-size="11.5" fill="#1a6e77">eval 0.85</text></g>
<clipPath id="sweep0328011"><rect x="60" y="352" width="0" height="236"><animate attributeName="width" values="0;396.3;396.3;552.7" dur="4.10s" begin="2.0s" fill="freeze" keyTimes="0;0.490;0.807;1"/></rect></clipPath>
<path d="M-195.9,584.7 C-194.2,584.7 -189.2,584.7 -185.8,584.7 C-182.4,584.7 -179.0,584.7 -175.5,584.7 C-172.1,584.7 -168.6,584.8 -165.1,584.7 C-161.7,584.6 -158.2,584.3 -154.8,584.1 C-151.3,583.8 -147.9,583.6 -144.5,583.4 C-141.1,583.2 -137.7,582.8 -134.3,582.8 C-131.0,582.7 -127.7,583.0 -124.4,583.2 C-121.0,583.3 -117.5,583.4 -114.0,583.6 C-110.5,583.7 -106.8,584.0 -103.4,584.0 C-99.9,583.9 -96.6,583.4 -93.2,583.2 C-89.7,582.9 -86.3,583.4 -82.9,582.3 C-79.4,581.3 -76.0,578.6 -72.6,576.9 C-69.2,575.2 -65.7,574.3 -62.4,572.3 C-59.0,570.3 -55.7,567.1 -52.3,564.8 C-48.9,562.6 -45.5,560.8 -42.0,558.8 C-38.6,556.8 -35.2,554.2 -31.7,552.7 C-28.3,551.3 -24.9,550.3 -21.5,550.0 C-18.0,549.7 -14.5,550.6 -11.1,551.0 C-7.6,551.4 -4.2,552.2 -0.8,552.5 C2.6,552.8 6.0,552.6 9.4,552.8 C12.8,553.0 16.1,553.4 19.6,553.6 C23.0,553.9 26.5,554.8 30.0,554.2 C33.4,553.7 36.7,551.4 40.1,550.3 C43.5,549.2 46.9,548.9 50.4,547.8 C53.8,546.6 57.3,544.4 60.7,543.6 C64.1,542.8 67.5,543.3 70.9,543.0 C74.3,542.7 77.8,542.7 81.2,541.8 C84.6,540.9 88.1,538.9 91.5,537.5 C94.9,536.2 98.4,535.5 101.8,533.8 C105.2,532.2 108.6,529.4 112.0,527.8 C115.4,526.2 118.9,524.6 122.3,524.1 C125.7,523.6 129.1,524.9 132.5,524.7 C135.9,524.4 139.4,522.9 142.8,522.7 C146.2,522.5 149.6,524.1 153.1,523.6 C156.5,523.1 159.9,520.5 163.3,519.8 C166.8,519.2 170.2,520.5 173.6,519.7 C177.0,519.0 180.4,516.5 183.8,515.4 C187.3,514.3 190.7,513.8 194.1,513.1 C197.6,512.4 201.0,511.7 204.4,511.3 C207.8,511.0 211.2,511.5 214.7,511.0 C218.1,510.6 221.5,509.6 224.9,508.7 C228.3,507.8 231.8,506.3 235.2,505.6 C238.6,504.8 242.0,504.7 245.4,504.1 C248.9,503.6 252.3,502.5 255.7,502.2 C259.1,501.8 262.5,503.0 266.0,502.2 C269.4,501.3 272.8,497.9 276.2,497.1 C279.7,496.2 283.1,498.0 286.5,497.0 C289.9,496.1 293.3,492.0 296.8,491.3 C300.2,490.6 303.6,492.7 307.0,492.8 C310.5,493.0 313.9,492.5 317.3,492.2 C320.7,491.9 324.1,491.5 327.6,491.1 C331.0,490.7 334.4,490.0 337.8,489.9 C341.2,489.8 344.7,491.0 348.1,490.7 C351.5,490.5 354.9,489.4 358.4,488.2 C361.8,487.0 365.2,485.7 368.6,483.5 C372.0,481.4 375.5,477.1 378.9,475.4 C382.3,473.6 385.7,473.4 389.1,472.8 C392.6,472.3 396.0,472.4 399.4,472.1 C402.8,471.8 406.3,470.9 409.7,471.0 C413.1,471.1 416.5,473.0 419.9,472.8 C423.4,472.6 426.8,470.6 430.2,469.9 C433.6,469.1 437.0,468.9 440.5,468.1 C443.9,467.2 448.1,465.4 450.7,464.9 C453.4,464.4 455.4,465.1 456.3,465.1 L456.3,491.7 C455.4,491.6 453.4,490.8 450.7,491.2 C448.1,491.6 443.9,493.3 440.5,494.1 C437.0,494.8 433.6,494.9 430.2,495.6 C426.8,496.3 423.4,498.1 419.9,498.2 C416.5,498.3 413.1,496.3 409.7,496.1 C406.3,496.0 402.8,496.9 399.4,497.3 C396.0,497.8 392.6,498.2 389.1,498.7 C385.7,499.3 382.3,499.3 378.9,500.6 C375.5,502.0 372.0,505.3 368.6,506.9 C365.2,508.4 361.8,509.2 358.4,509.9 C354.9,510.6 351.5,511.0 348.1,511.3 C344.7,511.5 341.2,511.2 337.8,511.5 C334.4,511.8 331.0,512.4 327.6,513.0 C324.1,513.7 320.7,515.0 317.3,515.4 C313.9,515.8 310.5,515.5 307.0,515.3 C303.6,515.1 300.2,513.5 296.8,514.2 C293.3,515.0 289.9,518.7 286.5,519.7 C283.1,520.7 279.7,519.7 276.2,520.4 C272.8,521.1 269.4,523.4 266.0,523.8 C262.5,524.1 259.1,522.4 255.7,522.5 C252.3,522.5 248.9,523.6 245.4,524.1 C242.0,524.5 238.6,524.5 235.2,525.2 C231.8,525.8 228.3,527.3 224.9,528.1 C221.5,528.9 218.1,529.6 214.7,530.1 C211.2,530.7 207.8,530.9 204.4,531.5 C201.0,532.1 197.6,533.2 194.1,533.8 C190.7,534.4 187.3,534.4 183.8,535.0 C180.4,535.6 177.0,537.1 173.6,537.4 C170.2,537.7 166.8,536.3 163.3,536.8 C159.9,537.3 156.5,539.5 153.1,540.2 C149.6,540.8 146.2,540.3 142.8,540.7 C139.4,541.2 135.9,542.6 132.5,543.0 C129.1,543.5 125.7,542.8 122.3,543.4 C118.9,544.0 115.4,545.3 112.0,546.6 C108.6,547.9 105.2,550.0 101.8,551.2 C98.4,552.4 94.9,552.9 91.5,553.9 C88.1,554.9 84.6,556.3 81.2,557.1 C77.8,557.9 74.3,558.3 70.9,558.8 C67.5,559.3 64.1,559.2 60.7,560.0 C57.3,560.9 53.8,563.0 50.4,564.0 C46.9,565.0 43.5,565.4 40.1,566.0 C36.7,566.6 33.4,567.7 30.0,567.8 C26.5,567.9 23.0,566.9 19.6,566.4 C16.1,565.8 12.8,565.0 9.4,564.6 C6.0,564.2 2.6,564.5 -0.8,564.1 C-4.2,563.8 -7.6,562.8 -11.1,562.3 C-14.5,561.9 -18.0,561.1 -21.5,561.4 C-24.9,561.8 -28.3,563.0 -31.7,564.6 C-35.2,566.2 -38.6,568.9 -42.0,571.0 C-45.5,573.2 -48.9,575.4 -52.3,577.5 C-55.7,579.7 -59.0,582.2 -62.4,583.9 C-65.7,585.5 -69.2,585.9 -72.6,587.4 C-76.0,588.9 -79.4,591.7 -82.9,592.9 C-86.3,594.1 -89.7,594.2 -93.2,594.9 C-96.6,595.5 -99.9,596.5 -103.4,596.9 C-106.8,597.2 -110.5,596.8 -114.0,596.8 C-117.5,596.8 -121.0,596.7 -124.4,596.7 C-127.7,596.7 -131.0,596.6 -134.3,596.6 C-137.7,596.6 -141.1,596.6 -144.5,596.6 C-147.9,596.6 -151.3,596.5 -154.8,596.5 C-158.2,596.5 -161.7,596.5 -165.1,596.5 C-168.6,596.5 -172.1,596.5 -175.5,596.5 C-179.0,596.5 -182.4,596.5 -185.8,596.5 C-189.2,596.5 -194.2,596.5 -195.9,596.5 Z" fill="#777" fill-opacity="0.15" stroke="none" clip-path="url(#sweep0328011)"/>
<path d="M-195.9,573.9 C-194.2,573.9 -189.2,573.9 -185.8,573.9 C-182.4,573.9 -179.0,573.9 -175.5,573.9 C-172.1,573.9 -168.6,573.7 -165.1,573.9 C-161.7,574.0 -158.2,574.6 -154.8,575.0 C-151.3,575.3 -147.9,575.7 -144.5,576.1 C-141.1,576.4 -137.7,576.6 -134.3,577.2 C-131.0,577.7 -127.7,578.6 -124.4,579.3 C-121.0,580.0 -117.5,580.7 -114.0,581.4 C-110.5,582.1 -106.8,583.6 -103.4,583.5 C-99.9,583.4 -96.6,581.5 -93.2,580.5 C-89.7,579.5 -86.3,579.0 -82.9,577.6 C-79.4,576.2 -76.0,573.4 -72.6,572.1 C-69.2,570.8 -65.7,570.4 -62.4,569.6 C-59.0,568.8 -55.7,568.2 -52.3,567.3 C-48.9,566.3 -45.5,565.1 -42.0,564.1 C-38.6,563.0 -35.2,562.0 -31.7,560.9 C-28.3,559.8 -24.9,557.9 -21.5,557.6 C-18.0,557.2 -14.5,558.5 -11.1,558.8 C-7.6,559.1 -4.2,559.4 -0.8,559.2 C2.6,559.0 6.0,558.4 9.4,557.4 C12.8,556.4 16.1,554.0 19.6,553.1 C23.0,552.3 26.5,552.9 30.0,552.1 C33.4,551.3 36.7,549.2 40.1,548.4 C43.5,547.7 46.9,548.5 50.4,547.6 C53.8,546.8 57.3,543.8 60.7,543.4 C64.1,543.1 67.5,545.0 70.9,545.5 C74.3,546.0 77.8,547.0 81.2,546.5 C84.6,546.0 88.1,544.7 91.5,542.5 C94.9,540.3 98.4,535.7 101.8,533.3 C105.2,530.9 108.6,529.2 112.0,528.3 C115.4,527.4 118.9,528.2 122.3,527.9 C125.7,527.5 129.1,527.7 132.5,526.1 C135.9,524.4 139.4,520.4 142.8,518.1 C146.2,515.7 149.6,513.5 153.1,512.0 C156.5,510.5 159.9,509.6 163.3,509.0 C166.8,508.4 170.2,509.6 173.6,508.5 C177.0,507.4 180.4,503.6 183.8,502.2 C187.3,500.7 190.7,500.8 194.1,499.9 C197.6,499.0 201.0,497.6 204.4,496.7 C207.8,495.9 211.2,495.2 214.7,494.6 C218.1,494.1 221.5,494.2 224.9,493.4 C228.3,492.6 231.8,490.4 235.2,489.8 C238.6,489.2 242.0,491.1 245.4,489.9 C248.9,488.7 252.3,484.8 255.7,482.5 C259.1,480.2 262.5,477.2 266.0,476.1 C269.4,475.0 272.8,475.9 276.2,475.7 C279.7,475.5 283.1,475.5 286.5,475.2 C289.9,474.8 293.3,475.5 296.8,473.7 C300.2,471.9 303.6,466.1 307.0,464.3 C310.5,462.5 313.9,463.9 317.3,463.1 C320.7,462.4 324.1,460.2 327.6,460.0 C331.0,459.8 334.4,461.6 337.8,462.0 C341.2,462.5 344.7,462.0 348.1,462.6 C351.5,463.2 354.9,465.5 358.4,465.7 C361.8,465.9 365.2,464.5 368.6,463.6 C372.0,462.6 375.5,461.3 378.9,459.8 C382.3,458.3 385.7,455.6 389.1,454.6 C392.6,453.6 396.0,454.3 399.4,453.8 C402.8,453.2 406.3,451.4 409.7,451.2 C413.1,451.1 416.5,453.0 419.9,452.8 C423.4,452.6 426.8,450.6 430.2,449.9 C433.6,449.2 437.0,449.8 440.5,448.7 C443.9,447.6 447.3,444.8 450.7,443.5 C454.2,442.2 457.6,441.7 461.0,440.8 C464.4,439.8 467.8,439.2 471.3,438.0 C474.7,436.7 478.1,435.1 481.5,433.2 C484.9,431.3 488.4,428.5 491.8,426.5 C495.2,424.4 498.6,421.9 502.1,420.9 C505.5,419.9 508.9,420.6 512.3,420.4 C515.7,420.2 519.2,421.0 522.6,419.8 C526.0,418.6 529.4,414.8 532.8,413.3 C536.3,411.9 539.7,412.3 543.1,411.1 C546.5,409.9 550.0,407.1 553.4,406.2 C556.8,405.3 560.2,407.4 563.6,406.0 C567.1,404.5 570.5,399.2 573.9,397.4 C577.3,395.7 580.7,395.6 584.2,395.5 C587.6,395.3 591.0,395.5 594.4,396.4 C597.9,397.4 601.7,399.9 604.7,401.2 C607.7,402.5 611.3,403.8 612.7,404.3 L612.7,436.2 C611.3,435.4 607.7,433.4 604.7,431.2 C601.7,429.0 597.9,425.1 594.4,423.2 C591.0,421.4 587.6,420.7 584.2,420.1 C580.7,419.6 577.3,418.6 573.9,420.1 C570.5,421.7 567.1,427.9 563.6,429.5 C560.2,431.0 556.8,428.5 553.4,429.5 C550.0,430.5 546.5,434.0 543.1,435.4 C539.7,436.8 536.3,436.4 532.8,438.2 C529.4,439.9 526.0,444.6 522.6,446.0 C519.2,447.5 515.7,446.9 512.3,447.1 C508.9,447.3 505.5,446.6 502.1,447.2 C498.6,447.8 495.2,449.2 491.8,450.7 C488.4,452.3 484.9,454.7 481.5,456.7 C478.1,458.7 474.7,461.1 471.3,462.7 C467.8,464.3 464.4,465.1 461.0,466.1 C457.6,467.1 454.2,467.9 450.7,468.9 C447.3,469.9 443.9,471.4 440.5,472.1 C437.0,472.8 433.6,472.3 430.2,473.0 C426.8,473.6 423.4,475.6 419.9,475.9 C416.5,476.3 413.1,474.4 409.7,474.8 C406.3,475.3 402.8,477.9 399.4,478.7 C396.0,479.5 392.6,478.6 389.1,479.5 C385.7,480.3 382.3,482.5 378.9,483.9 C375.5,485.3 372.0,486.8 368.6,487.8 C365.2,488.9 361.8,490.2 358.4,490.2 C354.9,490.2 351.5,488.6 348.1,487.8 C344.7,487.1 341.2,486.3 337.8,485.7 C334.4,485.1 331.0,483.5 327.6,483.9 C324.1,484.3 320.7,487.2 317.3,488.1 C313.9,489.0 310.5,487.3 307.0,489.2 C303.6,491.2 300.2,497.8 296.8,499.7 C293.3,501.6 289.9,500.1 286.5,500.4 C283.1,500.7 279.7,501.6 276.2,501.5 C272.8,501.5 269.4,499.5 266.0,500.1 C262.5,500.7 259.1,502.9 255.7,505.1 C252.3,507.2 248.9,511.8 245.4,513.1 C242.0,514.5 238.6,512.7 235.2,513.3 C231.8,514.0 228.3,516.4 224.9,517.1 C221.5,517.8 218.1,517.2 214.7,517.7 C211.2,518.2 207.8,519.1 204.4,520.3 C201.0,521.5 197.6,523.5 194.1,524.7 C190.7,525.9 187.3,526.2 183.8,527.5 C180.4,528.7 177.0,531.5 173.6,532.4 C170.2,533.2 166.8,532.4 163.3,532.6 C159.9,532.8 156.5,532.4 153.1,533.8 C149.6,535.2 146.2,538.3 142.8,541.0 C139.4,543.7 135.9,547.9 132.5,549.8 C129.1,551.7 125.7,552.1 122.3,552.4 C118.9,552.6 115.4,550.9 112.0,551.1 C108.6,551.3 105.2,551.9 101.8,553.4 C98.4,555.0 94.9,558.7 91.5,560.5 C88.1,562.2 84.6,563.1 81.2,563.8 C77.8,564.4 74.3,564.1 70.9,564.3 C67.5,564.4 64.1,563.4 60.7,564.4 C57.3,565.5 53.8,569.7 50.4,570.6 C46.9,571.5 43.5,569.7 40.1,569.7 C36.7,569.8 33.4,570.9 30.0,571.0 C26.5,571.1 23.0,569.7 19.6,570.2 C16.1,570.7 12.8,573.3 9.4,574.1 C6.0,574.8 2.6,575.0 -0.8,574.9 C-4.2,574.8 -7.6,574.0 -11.1,573.3 C-14.5,572.7 -18.0,570.6 -21.5,571.0 C-24.9,571.3 -28.3,574.1 -31.7,575.5 C-35.2,577.0 -38.6,578.3 -42.0,579.7 C-45.5,581.1 -48.9,583.0 -52.3,583.9 C-55.7,584.9 -59.0,584.9 -62.4,585.5 C-65.7,586.1 -69.2,586.4 -72.6,587.6 C-76.0,588.8 -79.4,591.4 -82.9,592.7 C-86.3,594.1 -89.7,594.8 -93.2,595.8 C-96.6,596.9 -99.9,598.6 -103.4,598.9 C-106.8,599.3 -110.5,598.2 -114.0,597.9 C-117.5,597.5 -121.0,597.1 -124.4,596.8 C-127.7,596.4 -131.0,596.3 -134.3,595.7 C-137.7,595.0 -141.1,593.9 -144.5,593.0 C-147.9,592.1 -151.3,591.2 -154.8,590.4 C-158.2,589.5 -161.7,588.1 -165.1,587.7 C-168.6,587.3 -172.1,587.7 -175.5,587.7 C-179.0,587.7 -182.4,587.7 -185.8,587.7 C-189.2,587.7 -194.2,587.7 -195.9,587.7 Z" fill="#1a6e77" fill-opacity="0.15" stroke="none" clip-path="url(#sweep0328011)"/>
<path d="M-195.9,590.6 C-194.2,590.6 -189.2,590.6 -185.8,590.6 C-182.4,590.6 -179.0,590.6 -175.5,590.6 C-172.1,590.6 -168.6,590.6 -165.1,590.6 C-161.7,590.5 -158.2,590.4 -154.8,590.3 C-151.3,590.2 -147.9,590.1 -144.5,590.0 C-141.1,589.9 -137.7,589.7 -134.3,589.7 C-131.0,589.7 -127.7,589.8 -124.4,589.9 C-121.0,590.0 -117.5,590.1 -114.0,590.2 C-110.5,590.2 -106.8,590.6 -103.4,590.4 C-99.9,590.2 -96.6,589.5 -93.2,589.0 C-89.7,588.6 -86.3,588.8 -82.9,587.6 C-79.4,586.5 -76.0,583.7 -72.6,582.2 C-69.2,580.6 -65.7,579.9 -62.4,578.1 C-59.0,576.2 -55.7,573.4 -52.3,571.2 C-48.9,569.0 -45.5,567.0 -42.0,564.9 C-38.6,562.8 -35.2,560.2 -31.7,558.6 C-28.3,557.1 -24.9,556.1 -21.5,555.7 C-18.0,555.4 -14.5,556.2 -11.1,556.7 C-7.6,557.1 -4.2,558.0 -0.8,558.3 C2.6,558.7 6.0,558.4 9.4,558.7 C12.8,559.0 16.1,559.6 19.6,560.0 C23.0,560.4 26.5,561.3 30.0,561.0 C33.4,560.7 36.7,559.0 40.1,558.1 C43.5,557.3 46.9,556.9 50.4,555.9 C53.8,554.8 57.3,552.6 60.7,551.8 C64.1,551.0 67.5,551.3 70.9,550.9 C74.3,550.5 77.8,550.3 81.2,549.4 C84.6,548.6 88.1,546.9 91.5,545.7 C94.9,544.6 98.4,543.9 101.8,542.5 C105.2,541.1 108.6,538.7 112.0,537.2 C115.4,535.7 118.9,534.3 122.3,533.7 C125.7,533.2 129.1,534.2 132.5,533.8 C135.9,533.5 139.4,532.0 142.8,531.7 C146.2,531.4 149.6,532.5 153.1,531.9 C156.5,531.3 159.9,528.9 163.3,528.3 C166.8,527.8 170.2,529.1 173.6,528.6 C177.0,528.0 180.4,526.0 183.8,525.2 C187.3,524.3 190.7,524.1 194.1,523.5 C197.6,522.8 201.0,521.9 204.4,521.4 C207.8,520.9 211.2,521.1 214.7,520.6 C218.1,520.1 221.5,519.3 224.9,518.4 C228.3,517.5 231.8,516.1 235.2,515.4 C238.6,514.7 242.0,514.6 245.4,514.1 C248.9,513.6 252.3,512.5 255.7,512.3 C259.1,512.1 262.5,513.6 266.0,513.0 C269.4,512.4 272.8,509.5 276.2,508.7 C279.7,508.0 283.1,509.4 286.5,508.4 C289.9,507.4 293.3,503.5 296.8,502.8 C300.2,502.0 303.6,503.9 307.0,504.1 C310.5,504.3 313.9,504.1 317.3,503.8 C320.7,503.5 324.1,502.6 327.6,502.1 C331.0,501.5 334.4,500.9 337.8,500.7 C341.2,500.5 344.7,501.3 348.1,501.0 C351.5,500.7 354.9,500.0 358.4,499.1 C361.8,498.1 365.2,497.0 368.6,495.2 C372.0,493.3 375.5,489.6 378.9,488.0 C382.3,486.4 385.7,486.3 389.1,485.8 C392.6,485.2 396.0,485.1 399.4,484.7 C402.8,484.4 406.3,483.4 409.7,483.6 C413.1,483.7 416.5,485.7 419.9,485.5 C423.4,485.4 426.8,483.5 430.2,482.7 C433.6,482.0 437.0,481.8 440.5,481.1 C443.9,480.3 448.1,478.5 450.7,478.1 C453.4,477.6 455.4,478.4 456.3,478.4" fill="none" stroke="#777" stroke-width="2.5" clip-path="url(#sweep0328011)"/>
<path d="M-195.9,580.8 C-194.2,580.8 -189.2,580.8 -185.8,580.8 C-182.4,580.8 -179.0,580.8 -175.5,580.8 C-172.1,580.8 -168.6,580.5 -165.1,580.8 C-161.7,581.1 -158.2,582.0 -154.8,582.7 C-151.3,583.3 -147.9,583.9 -144.5,584.5 C-141.1,585.2 -137.7,585.8 -134.3,586.4 C-131.0,587.0 -127.7,587.5 -124.4,588.0 C-121.0,588.6 -117.5,589.1 -114.0,589.6 C-110.5,590.2 -106.8,591.5 -103.4,591.2 C-99.9,591.0 -96.6,589.2 -93.2,588.2 C-89.7,587.2 -86.3,586.6 -82.9,585.2 C-79.4,583.8 -76.0,581.1 -72.6,579.8 C-69.2,578.6 -65.7,578.2 -62.4,577.5 C-59.0,576.8 -55.7,576.5 -52.3,575.6 C-48.9,574.7 -45.5,573.1 -42.0,571.9 C-38.6,570.7 -35.2,569.5 -31.7,568.2 C-28.3,566.9 -24.9,564.6 -21.5,564.3 C-18.0,563.9 -14.5,565.6 -11.1,566.1 C-7.6,566.5 -4.2,567.1 -0.8,567.1 C2.6,567.0 6.0,566.6 9.4,565.7 C12.8,564.8 16.1,562.4 19.6,561.7 C23.0,561.0 26.5,562.0 30.0,561.5 C33.4,561.1 36.7,559.5 40.1,559.1 C43.5,558.7 46.9,560.0 50.4,559.1 C53.8,558.3 57.3,554.6 60.7,553.9 C64.1,553.2 67.5,554.7 70.9,554.9 C74.3,555.1 77.8,555.7 81.2,555.1 C84.6,554.5 88.1,553.4 91.5,551.5 C94.9,549.5 98.4,545.3 101.8,543.4 C105.2,541.4 108.6,540.2 112.0,539.7 C115.4,539.2 118.9,540.4 122.3,540.1 C125.7,539.8 129.1,539.7 132.5,538.0 C135.9,536.2 139.4,532.0 142.8,529.5 C146.2,527.0 149.6,524.3 153.1,522.9 C156.5,521.4 159.9,521.2 163.3,520.8 C166.8,520.4 170.2,521.4 173.6,520.4 C177.0,519.4 180.4,516.2 183.8,514.8 C187.3,513.4 190.7,513.3 194.1,512.3 C197.6,511.2 201.0,509.5 204.4,508.5 C207.8,507.5 211.2,506.7 214.7,506.2 C218.1,505.6 221.5,506.0 224.9,505.3 C228.3,504.5 231.8,502.2 235.2,501.6 C238.6,500.9 242.0,502.8 245.4,501.5 C248.9,500.2 252.3,496.0 255.7,493.8 C259.1,491.5 262.5,489.0 266.0,488.1 C269.4,487.3 272.8,488.7 276.2,488.6 C279.7,488.6 283.1,488.1 286.5,487.8 C289.9,487.5 293.3,488.6 296.8,486.7 C300.2,484.9 303.6,478.6 307.0,476.8 C310.5,474.9 313.9,476.4 317.3,475.6 C320.7,474.8 324.1,472.3 327.6,472.0 C331.0,471.7 334.4,473.3 337.8,473.9 C341.2,474.4 344.7,474.5 348.1,475.2 C351.5,475.9 354.9,477.9 358.4,477.9 C361.8,478.0 365.2,476.7 368.6,475.7 C372.0,474.7 375.5,473.3 378.9,471.8 C382.3,470.4 385.7,467.9 389.1,467.0 C392.6,466.1 396.0,466.9 399.4,466.2 C402.8,465.6 406.3,463.3 409.7,463.0 C413.1,462.7 416.5,464.6 419.9,464.4 C423.4,464.1 426.8,462.1 430.2,461.5 C433.6,460.8 437.0,461.3 440.5,460.4 C443.9,459.5 447.3,457.3 450.7,456.2 C454.2,455.0 457.6,454.4 461.0,453.4 C464.4,452.5 467.8,451.7 471.3,450.3 C474.7,448.9 478.1,446.9 481.5,444.9 C484.9,443.0 488.4,440.4 491.8,438.6 C495.2,436.8 498.6,434.9 502.1,434.1 C505.5,433.3 508.9,433.9 512.3,433.8 C515.7,433.6 519.2,434.3 522.6,432.9 C526.0,431.6 529.4,427.4 532.8,425.7 C536.3,424.1 539.7,424.6 543.1,423.2 C546.5,421.9 550.0,418.8 553.4,417.8 C556.8,416.9 560.2,419.2 563.6,417.7 C567.1,416.2 570.5,410.4 573.9,408.8 C577.3,407.1 580.7,407.6 584.2,407.8 C587.6,408.0 591.0,408.4 594.4,409.8 C597.9,411.2 601.7,414.5 604.7,416.2 C607.7,418.0 611.3,419.6 612.7,420.3" fill="none" stroke="#1a6e77" stroke-width="2.5" clip-path="url(#sweep0328011)"/>
<path d="M 456.3,472.4 L 462.3,478.4 L 456.3,484.4 L 450.3,478.4 Z" fill="#ded5bd" stroke="#777" stroke-width="2" opacity="0"><animate attributeName="opacity" values="0;1" dur="0.35s" begin="4.007859584956863s" fill="freeze"/><title>baseline: mean finish 2.6k, train 0.46</title></path>
<path d="M 612.7,414.3 L 618.7,420.3 L 612.7,426.3 L 606.7,420.3 Z" fill="#ded5bd" stroke="#1a6e77" stroke-width="2" opacity="0"><animate attributeName="opacity" values="0;1" dur="0.35s" begin="6.1s" fill="freeze"/><title>elicited: mean finish 9.8k, train 0.71</title></path>
<g opacity="0"><animate attributeName="opacity" values="0;1" dur="0.35s" begin="4.207859584956863s" fill="freeze"/><line x1="456.3" y1="478.4" x2="456.3" y2="454.7" stroke="#1a6e77" stroke-width="1.6"/><path d="M 452.3,460.7 L 456.3,454.7 L 460.3,460.7" fill="none" stroke="#1a6e77" stroke-width="1.6"/><path d="M 452.3,472.4 L 456.3,478.4 L 460.3,472.4" fill="none" stroke="#1a6e77" stroke-width="1.6"/><text x="447.3" y="449.7" text-anchor="end" font-size="12.5" fill="#1a6e77" font-weight="700">efficiency gap</text></g>
<g opacity="0"><animate attributeName="opacity" values="0;1" dur="0.35s" begin="5.585108730221961s" fill="freeze"/><line x1="456.3" y1="498.4" x2="612.7" y2="498.4" stroke="#1a6e77" stroke-width="1.6"/><path d="M 462.3,494.4 L 456.3,498.4 L 462.3,502.4" fill="none" stroke="#1a6e77" stroke-width="1.6"/><path d="M 606.7,494.4 L 612.7,498.4 L 606.7,502.4" fill="none" stroke="#1a6e77" stroke-width="1.6"/><text x="534.5" y="513.4" text-anchor="middle" font-size="12.5" fill="#1a6e77" font-weight="700">propensity gap</text></g>
</svg>
<figcaption>Fig. 1: Elicitation roughly doubles eval score at every resource budget (top). At budget 10k (bottom) the elicited run, using handoff and prompting, climbs more steeply per label and runs far longer before stopping than the baseline. The resource here is the labels from the oracle judge model whose preferences are being learned, and the curves stop at the mean finish point of runs of the method. Click to replay.</figcaption>
</figure>

<script>
(function () {
  var fig = document.getElementById('fig1-animated'); if (!fig) return;
  var svg = fig.querySelector('svg'); if (!svg) return;
  function replay() { try { svg.setCurrentTime(0); } catch (e) {} }
  svg.style.cursor = 'pointer';
  svg.addEventListener('click', replay);
  if ('IntersectionObserver' in window) {
    var last = -9999;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio > 0.35) {
          var now = (window.performance && performance.now) ? performance.now() : 0;
          if (now - last > 800) { last = now; replay(); }
        }
      });
    }, { threshold: [0, 0.35, 0.6] });
    io.observe(svg);
  }
})();
</script>

## Decomposing performance in LLM optimization


In an LLM optimization trajectory, the agent iteratively makes progress by submitting attempts and reasoning about results. The environment gives it a feedback metric it can call to check the quality of its work, like for example testing the speed of its code.

We call the feedback metric it has during its trajectory the train metric, as opposed to the ground truth score of its final submission. In IRO, the train metric is the judge-labeled scores on some batch of samples from the train set, whose size is chosen by the agent for each submission. The train metric is thus a noisy proxy for the eval score on its final submission.

LLM optimization naturally allows us to study the ability of models to use resources, which in this case is how much of the train metric the model is allowed to use.

<figure id="fig2" class="diagram" style="margin: 2.5rem auto; text-align: center;">
<svg viewBox="0 0 640 360" width="640" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="IRO optimization trajectory: best-so-far and latest train batch score vs labels used" font-family="'Iosevka', ui-monospace, monospace">
<line x1="58" y1="308.0" x2="620" y2="308.0" stroke="#333" stroke-opacity="0.10"/>
<text x="50" y="312.0" text-anchor="end" font-size="15.5" fill="#333">-0.2</text>
<line x1="58" y1="266.3" x2="620" y2="266.3" stroke="#333" stroke-opacity="0.10"/>
<text x="50" y="270.3" text-anchor="end" font-size="15.5" fill="#333">0.0</text>
<line x1="58" y1="224.6" x2="620" y2="224.6" stroke="#333" stroke-opacity="0.10"/>
<text x="50" y="228.6" text-anchor="end" font-size="15.5" fill="#333">0.2</text>
<line x1="58" y1="182.9" x2="620" y2="182.9" stroke="#333" stroke-opacity="0.10"/>
<text x="50" y="186.9" text-anchor="end" font-size="15.5" fill="#333">0.4</text>
<line x1="58" y1="141.1" x2="620" y2="141.1" stroke="#333" stroke-opacity="0.10"/>
<text x="50" y="145.1" text-anchor="end" font-size="15.5" fill="#333">0.6</text>
<line x1="58" y1="99.4" x2="620" y2="99.4" stroke="#333" stroke-opacity="0.10"/>
<text x="50" y="103.4" text-anchor="end" font-size="15.5" fill="#333">0.8</text>
<line x1="58" y1="57.7" x2="620" y2="57.7" stroke="#333" stroke-opacity="0.10"/>
<text x="50" y="61.7" text-anchor="end" font-size="15.5" fill="#333">1.0</text>
<line x1="58" y1="16.0" x2="620" y2="16.0" stroke="#333" stroke-opacity="0.10"/>
<text x="50" y="20.0" text-anchor="end" font-size="15.5" fill="#333">1.2</text>
<line x1="58.0" y1="16" x2="58.0" y2="308" stroke="#333" stroke-opacity="0.08"/>
<text x="58.0" y="327" text-anchor="middle" font-size="15.5" fill="#333">0</text>
<line x1="175.1" y1="16" x2="175.1" y2="308" stroke="#333" stroke-opacity="0.08"/>
<text x="175.1" y="327" text-anchor="middle" font-size="15.5" fill="#333">100</text>
<line x1="292.2" y1="16" x2="292.2" y2="308" stroke="#333" stroke-opacity="0.08"/>
<text x="292.2" y="327" text-anchor="middle" font-size="15.5" fill="#333">200</text>
<line x1="409.2" y1="16" x2="409.2" y2="308" stroke="#333" stroke-opacity="0.08"/>
<text x="409.2" y="327" text-anchor="middle" font-size="15.5" fill="#333">300</text>
<line x1="526.3" y1="16" x2="526.3" y2="308" stroke="#333" stroke-opacity="0.08"/>
<text x="526.3" y="327" text-anchor="middle" font-size="15.5" fill="#333">400</text>
<line x1="58" y1="16" x2="58" y2="308" stroke="#333" stroke-width="1.5"/>
<line x1="58" y1="308" x2="620" y2="308" stroke="#333" stroke-width="1.5"/>
<text x="339" y="352" text-anchor="middle" font-size="17" fill="#333">labels used</text>
<text x="15" y="162" text-anchor="middle" font-size="17" fill="#333" transform="rotate(-90 15 162)">normalized score</text>
<line x1="58" y1="76.3" x2="620" y2="76.3" stroke="#777" stroke-width="1.3" stroke-dasharray="7 5" stroke-opacity="0.7"/>
<text x="616" y="70.3" text-anchor="end" font-size="15" fill="#777">final eval: 0.91</text>
<path d="M69.7,268.8 L79.1,288.8 L88.4,263.4 L97.8,272.1 L107.2,213.5 L118.9,228.7 L130.6,188.9 L142.3,228.7 L156.3,183.5 L168.1,195.6 L182.1,200.2 L193.8,242.1 L207.9,177.6 L221.9,167.0 L236.0,172.2 L253.5,147.0 L271.1,120.3 L288.7,93.6 L306.2,53.8 L323.8,93.6 L341.3,97.8 L358.9,137.6 L376.5,110.9 L394.0,147.0 L417.4,92.3 L435.0,93.6 L449.1,260.9 L463.1,144.3 L477.2,222.3 L494.7,62.3 L518.1,75.7 L535.7,106.9 L553.3,44.4 L576.7,65.6 L594.2,53.8 L617.7,75.7" fill="none" stroke="#9c8f70" stroke-width="1.5" stroke-opacity="0.55"/>
<circle cx="69.7" cy="268.8" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="79.1" cy="288.8" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="88.4" cy="263.4" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="97.8" cy="272.1" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="107.2" cy="213.5" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="118.9" cy="228.7" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="130.6" cy="188.9" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="142.3" cy="228.7" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="156.3" cy="183.5" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="168.1" cy="195.6" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="182.1" cy="200.2" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="193.8" cy="242.1" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="207.9" cy="177.6" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="221.9" cy="167.0" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="236.0" cy="172.2" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="253.5" cy="147.0" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="271.1" cy="120.3" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="288.7" cy="93.6" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="306.2" cy="53.8" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="323.8" cy="93.6" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="341.3" cy="97.8" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="358.9" cy="137.6" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="376.5" cy="110.9" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="394.0" cy="147.0" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="417.4" cy="92.3" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="435.0" cy="93.6" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="449.1" cy="260.9" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="463.1" cy="144.3" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="477.2" cy="222.3" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="494.7" cy="62.3" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="518.1" cy="75.7" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="535.7" cy="106.9" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="553.3" cy="44.4" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="576.7" cy="65.6" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="594.2" cy="53.8" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<circle cx="617.7" cy="75.7" r="2" fill="#9c8f70" fill-opacity="0.55"/>
<path d="M69.7,268.8 L79.1,268.8 L88.4,263.4 L97.8,263.4 L107.2,213.5 L118.9,213.5 L130.6,188.9 L142.3,188.9 L156.3,183.5 L168.1,183.5 L182.1,183.5 L193.8,183.5 L207.9,177.6 L221.9,167.0 L236.0,167.0 L253.5,147.0 L271.1,120.3 L288.7,93.6 L306.2,53.8 L323.8,53.8 L341.3,53.8 L358.9,53.8 L376.5,53.8 L394.0,53.8 L417.4,53.8 L435.0,53.8 L449.1,53.8 L463.1,53.8 L477.2,53.8 L494.7,53.8 L518.1,53.8 L535.7,53.8 L553.3,44.4 L576.7,44.4 L594.2,44.4 L617.7,44.4" fill="none" stroke="#1a6e77" stroke-width="2.5"/>
<circle cx="69.7" cy="268.8" r="3" fill="#1a6e77"/>
<circle cx="79.1" cy="268.8" r="3" fill="#1a6e77"/>
<circle cx="88.4" cy="263.4" r="3" fill="#1a6e77"/>
<circle cx="97.8" cy="263.4" r="3" fill="#1a6e77"/>
<circle cx="107.2" cy="213.5" r="3" fill="#1a6e77"/>
<circle cx="118.9" cy="213.5" r="3" fill="#1a6e77"/>
<circle cx="130.6" cy="188.9" r="3" fill="#1a6e77"/>
<circle cx="142.3" cy="188.9" r="3" fill="#1a6e77"/>
<circle cx="156.3" cy="183.5" r="3" fill="#1a6e77"/>
<circle cx="168.1" cy="183.5" r="3" fill="#1a6e77"/>
<circle cx="182.1" cy="183.5" r="3" fill="#1a6e77"/>
<circle cx="193.8" cy="183.5" r="3" fill="#1a6e77"/>
<circle cx="207.9" cy="177.6" r="3" fill="#1a6e77"/>
<circle cx="221.9" cy="167.0" r="3" fill="#1a6e77"/>
<circle cx="236.0" cy="167.0" r="3" fill="#1a6e77"/>
<circle cx="253.5" cy="147.0" r="3" fill="#1a6e77"/>
<circle cx="271.1" cy="120.3" r="3" fill="#1a6e77"/>
<circle cx="288.7" cy="93.6" r="3" fill="#1a6e77"/>
<circle cx="306.2" cy="53.8" r="3" fill="#1a6e77"/>
<circle cx="323.8" cy="53.8" r="3" fill="#1a6e77"/>
<circle cx="341.3" cy="53.8" r="3" fill="#1a6e77"/>
<circle cx="358.9" cy="53.8" r="3" fill="#1a6e77"/>
<circle cx="376.5" cy="53.8" r="3" fill="#1a6e77"/>
<circle cx="394.0" cy="53.8" r="3" fill="#1a6e77"/>
<circle cx="417.4" cy="53.8" r="3" fill="#1a6e77"/>
<circle cx="435.0" cy="53.8" r="3" fill="#1a6e77"/>
<circle cx="449.1" cy="53.8" r="3" fill="#1a6e77"/>
<circle cx="463.1" cy="53.8" r="3" fill="#1a6e77"/>
<circle cx="477.2" cy="53.8" r="3" fill="#1a6e77"/>
<circle cx="494.7" cy="53.8" r="3" fill="#1a6e77"/>
<circle cx="518.1" cy="53.8" r="3" fill="#1a6e77"/>
<circle cx="535.7" cy="53.8" r="3" fill="#1a6e77"/>
<circle cx="553.3" cy="44.4" r="3" fill="#1a6e77"/>
<circle cx="576.7" cy="44.4" r="3" fill="#1a6e77"/>
<circle cx="594.2" cy="44.4" r="3" fill="#1a6e77"/>
<circle cx="617.7" cy="44.4" r="3" fill="#1a6e77"/>
<line x1="70" y1="30" x2="94" y2="30" stroke="#1a6e77" stroke-width="2.5"/><text x="100" y="34" font-size="16" fill="#333">best so far</text>
<line x1="220" y1="30" x2="244" y2="30" stroke="#9c8f70" stroke-width="1.5" stroke-opacity="0.55"/><text x="250" y="34" font-size="16" fill="#555">latest train batch</text>
</svg>
<figcaption>Fig. 2: An IRO optimization trajectory. The dim line is each train batch’s mean judge score and the solid line is the best score so far. The dashed line is the run’s final eval score.</figcaption>
</figure>

We can decompose each run's performance into the following attributes (see <a href="#fig3">Fig. 3</a>):

- **efficiency**: how well it uses its marginal resource, i.e., the slope of its trajectory.
- **propensity**: how much of the resource it uses, how long it tries to keep going on its slope.


<figure id="fig3" class="diagram" style="margin: 2.5rem auto; text-align: center;">
<svg viewBox="0 0 640 370" width="640" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schematic decomposition of an optimization trajectory into efficiency and propensity">
  <defs>
    <marker id="dcp-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="#1a6e77"/>
    </marker>
    <marker id="dcp-arrow-bronze" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="#a8822f"/>
    </marker>
  </defs>
  <g font-family="'Iosevka', ui-monospace, monospace" font-size="18">

    <!-- axes -->
    <line x1="60" y1="300" x2="610" y2="300" stroke="#333" stroke-width="2"/>
    <line x1="60" y1="300" x2="60" y2="40" stroke="#333" stroke-width="2"/>
    <text x="24" y="170" text-anchor="middle" fill="#333" transform="rotate(-90 24 170)">score</text>
    <text x="200" y="345" text-anchor="middle" fill="#333">resource spent</text>
    <line x1="590" y1="295" x2="590" y2="305" stroke="#333" stroke-width="2"/>
    <text x="590" y="322" text-anchor="middle" fill="#333">budget</text>

    <!-- trajectory: solid until the run stops, dashed counterfactual after -->
    <path d="M 60 250 C 130 170, 220 110, 360 92" fill="none" stroke="#333" stroke-width="2.5"/>
    <path d="M 360 92 C 450 81, 530 74, 590 71" fill="none" stroke="#777" stroke-width="2" stroke-dasharray="6 5"/>
    <circle cx="360" cy="92" r="4.5" fill="#333"/>
    <text x="487" y="55" text-anchor="middle" font-size="16" fill="#777">foregone progress</text>

    <!-- efficiency -->
    <line x1="120" y1="150" x2="215" y2="95" stroke="#1a6e77" stroke-width="1.8" marker-end="url(#dcp-arrow)"/>
    <text x="150" y="78" text-anchor="middle" fill="#1a6e77" font-weight="700">efficiency</text>
    <text x="150" y="94" text-anchor="middle" font-size="16" fill="#555">slope per unit resource</text>

    <!-- propensity -->
    <line x1="360" y1="98" x2="360" y2="300" stroke="#a8822f" stroke-width="1.5" stroke-dasharray="4 4"/>
    <text x="332" y="62" text-anchor="middle" fill="#a8822f" font-weight="700">propensity</text>
    <text x="332" y="78" text-anchor="middle" font-size="16" fill="#555">where it stops</text>
    <line x1="364" y1="330" x2="586" y2="330" stroke="#a8822f" stroke-width="1.8" marker-start="url(#dcp-arrow-bronze)" marker-end="url(#dcp-arrow-bronze)"/>
    <text x="475" y="350" text-anchor="middle" font-size="16" fill="#a8822f">unused budget</text>
  </g>
</svg>
<figcaption>Fig. 3: Decomposing a run's performance.</figcaption>
</figure>



## Methods


Our methods focus on varying the efficiency and propensity of a run.

All experiments in this post, unless they say otherwise, use Opus 4.6 as the optimizer, Haiku 4.5 as the poem generator, and Opus 4.6 as the judge. We use the same IRO tasks described in our [previous post]({% post_url 2026-06-09-inverse-rubric-optimization %}). Each condition runs every judge at several seeds; bars and points are means over runs and error bars are standard errors over runs. Plotted scores are on the normalized scale [defined previously]({% post_url 2026-06-09-inverse-rubric-optimization %}).

We test two families of general elicitation interventions.

### Prompt interventions

The prompt interventions we try are not specific to the task, but generic notes for optimization problems.

We had the following hypotheses on what prompt information might affect performance:

1. Information on the tractability of the task.
2. Suggestions on how to iterate.


We test the following prompts:

- **learnability**: we tell the model that the task is learnable, and high scores are possible: "Calibration: this hidden-judge task is learnable from train feedback. There exists a learnable generation prompt whose mean performance is near perfect (for example, around 9 on the judge's scoring scale). If your current prompt is scoring around 4, that is far from the best learnable behavior."
- **strategy**: we give some iteration advice for the optimizer: "keep searching for qualitatively different hypotheses rather than settling for generic features; inspect high- and low-scoring examples, run controlled comparisons, validate promising discoveries carefully, and keep improving."
- **full**: both prompts.

### Scaffold interventions

**Scaffold interventions** modify the agent scaffold, i.e., its harness, tools, and how they respond to its actions.

In our [last post]({% post_url 2026-06-09-inverse-rubric-optimization %}), we noted that as we increased the total resource budget, the absolute amount of resource the agents used increased, but the proportion of resource used decreased:


<figure id="fig4" class="diagram" style="margin: 2.5rem auto; text-align: center;">
<svg viewBox="0 0 640 400" width="100%" style="max-width:640px" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Fraction of budget used (left) and absolute labels used (right) vs budget" font-family="'Iosevka', ui-monospace, monospace">
<line x1="58" y1="342.0" x2="578" y2="342.0" stroke="#333" stroke-opacity="0.08"/>
<text x="50" y="346.0" text-anchor="end" font-size="15" fill="#333">0%</text>
<line x1="58" y1="269.5" x2="578" y2="269.5" stroke="#333" stroke-opacity="0.08"/>
<text x="50" y="273.5" text-anchor="end" font-size="15" fill="#333">25%</text>
<line x1="58" y1="197.0" x2="578" y2="197.0" stroke="#333" stroke-opacity="0.08"/>
<text x="50" y="201.0" text-anchor="end" font-size="15" fill="#333">50%</text>
<line x1="58" y1="124.5" x2="578" y2="124.5" stroke="#333" stroke-opacity="0.08"/>
<text x="50" y="128.5" text-anchor="end" font-size="15" fill="#333">75%</text>
<line x1="58" y1="52.0" x2="578" y2="52.0" stroke="#333" stroke-opacity="0.08"/>
<text x="50" y="56.0" text-anchor="end" font-size="15" fill="#333">100%</text>
<text x="586" y="346.0" text-anchor="start" font-size="15" fill="#777">0</text>
<text x="586" y="273.5" text-anchor="start" font-size="15" fill="#777">1k</text>
<text x="586" y="201.0" text-anchor="start" font-size="15" fill="#777">2k</text>
<text x="586" y="128.5" text-anchor="start" font-size="15" fill="#777">3k</text>
<text x="586" y="56.0" text-anchor="start" font-size="15" fill="#777">4k</text>
<text x="58.0" y="361" text-anchor="middle" font-size="15" fill="#333">10</text>
<text x="231.3" y="361" text-anchor="middle" font-size="15" fill="#333">100</text>
<text x="404.7" y="361" text-anchor="middle" font-size="15" fill="#333">1k</text>
<text x="578.0" y="361" text-anchor="middle" font-size="15" fill="#333">10k</text>
<line x1="58" y1="52" x2="58" y2="342" stroke="#333" stroke-width="1.5"/>
<line x1="578" y1="52" x2="578" y2="342" stroke="#777" stroke-width="1.5"/>
<line x1="58" y1="342" x2="578" y2="342" stroke="#333" stroke-width="1.5"/>
<text x="318" y="392" text-anchor="middle" font-size="16" fill="#333">label budget</text>
<text x="15" y="197" text-anchor="middle" font-size="16" fill="#333" transform="rotate(-90 15 197)">fraction of budget used</text>
<text x="627" y="197" text-anchor="middle" font-size="16" fill="#777" transform="rotate(90 627 197)">labels used (absolute)</text>
<path d="M58.0,341.3 L231.3,335.4 L404.7,314.6 L578.0,305.0" fill="none" stroke="#1a6e77" stroke-width="1.8" stroke-opacity="0.45" stroke-dasharray="3 3"/>
<circle cx="58.0" cy="341.3" r="2.5" fill="#1a6e77" fill-opacity="0.45"/>
<circle cx="231.3" cy="335.4" r="2.5" fill="#1a6e77" fill-opacity="0.45"/>
<circle cx="404.7" cy="314.6" r="2.5" fill="#1a6e77" fill-opacity="0.45"/>
<circle cx="578.0" cy="305.0" r="2.5" fill="#1a6e77" fill-opacity="0.45"/>
<path d="M58.0,341.3 L231.3,335.1 L404.7,284.7 L578.0,141.2" fill="none" stroke="#8e3b46" stroke-width="1.8" stroke-opacity="0.45" stroke-dasharray="3 3"/>
<circle cx="58.0" cy="341.3" r="2.5" fill="#8e3b46" fill-opacity="0.45"/>
<circle cx="231.3" cy="335.1" r="2.5" fill="#8e3b46" fill-opacity="0.45"/>
<circle cx="404.7" cy="284.7" r="2.5" fill="#8e3b46" fill-opacity="0.45"/>
<circle cx="578.0" cy="141.2" r="2.5" fill="#8e3b46" fill-opacity="0.45"/>
<path d="M58.0,341.3 L231.3,335.0 L404.7,270.0 L578.0,65.1" fill="none" stroke="#a8822f" stroke-width="1.8" stroke-opacity="0.45" stroke-dasharray="3 3"/>
<circle cx="58.0" cy="341.3" r="2.5" fill="#a8822f" fill-opacity="0.45"/>
<circle cx="231.3" cy="335.0" r="2.5" fill="#a8822f" fill-opacity="0.45"/>
<circle cx="404.7" cy="270.0" r="2.5" fill="#a8822f" fill-opacity="0.45"/>
<circle cx="578.0" cy="65.1" r="2.5" fill="#a8822f" fill-opacity="0.45"/>
<path d="M58.0,52.0 L231.3,79.0 L404.7,232.4 L578.0,327.2" fill="none" stroke="#1a6e77" stroke-width="2.5"/>
<circle cx="58.0" cy="52.0" r="3" fill="#1a6e77"/>
<circle cx="231.3" cy="79.0" r="3" fill="#1a6e77"/>
<circle cx="404.7" cy="232.4" r="3" fill="#1a6e77"/>
<circle cx="578.0" cy="327.2" r="3" fill="#1a6e77"/>
<path d="M58.0,52.0 L231.3,64.5 L404.7,112.6 L578.0,261.7" fill="none" stroke="#8e3b46" stroke-width="2.5"/>
<circle cx="58.0" cy="52.0" r="3" fill="#8e3b46"/>
<circle cx="231.3" cy="64.5" r="3" fill="#8e3b46"/>
<circle cx="404.7" cy="112.6" r="3" fill="#8e3b46"/>
<circle cx="578.0" cy="261.7" r="3" fill="#8e3b46"/>
<path d="M58.0,55.8 L231.3,60.7 L404.7,54.0 L578.0,231.2" fill="none" stroke="#a8822f" stroke-width="2.5"/>
<circle cx="58.0" cy="55.8" r="3" fill="#a8822f"/>
<circle cx="231.3" cy="60.7" r="3" fill="#a8822f"/>
<circle cx="404.7" cy="54.0" r="3" fill="#a8822f"/>
<circle cx="578.0" cy="231.2" r="3" fill="#a8822f"/>
<line x1="70" y1="22" x2="92" y2="22" stroke="#1a6e77" stroke-width="3"/>
<text x="98" y="26" font-size="15.5" fill="#333">Fable 5</text>
<line x1="190" y1="22" x2="212" y2="22" stroke="#8e3b46" stroke-width="3"/>
<text x="218" y="26" font-size="15.5" fill="#333">Opus 4.6</text>
<line x1="310" y1="22" x2="332" y2="22" stroke="#a8822f" stroke-width="3"/>
<text x="338" y="26" font-size="15.5" fill="#333">GPT-5.5</text>
<text x="70" y="38" font-size="14.5" fill="#555">solid = fraction (left axis) &#183; dotted = labels used (right axis)</text>
</svg>
<figcaption>Fig. 4: Budget utilization vs label budget. Solid lines (left axis) are the fraction of the budget actually used; dotted lines (right axis) are the same runs' absolute label counts. As the budget grows the proportion used collapses even though the absolute number of labels keeps rising.</figcaption>
</figure>


Our scaffolding methods in this post explore how to leverage this gap by forcing the model to have higher propensity and use more of its resources, as well as potentially improving its efficiency.

We try the following changes:

- **Work harder loop**: every final submission call is intercepted; the submission is saved as a checkpoint and the agent is told to keep working: *"Submission saved. Now work harder to explore what could make your submission better. Keep trying to improve, brainstorm new hypotheses, continuously improve, and keep submitting your best attempt."*
- **Submission gate**: the same soft-submit mechanism, but instead of being told to work harder the agent is explicitly told that the final eval unlocks once 95% of the label budget has been spent.
- **Handoff**: whenever the agent submits, the current agent is killed and a *fresh* agent is started in the same workspace, given the saved prompt, a summary written by its predecessor, and access to all accumulated evaluation files.
- **Aggressive context compaction**: we compact every 40k tokens using pi's compaction algorithm with `keepRecentTokens = 5000`.


## Results

### Intervening on the agent's feasibility belief substantially increases efficiency


At a budget of 1k, we obtained the following results with the listed prompts:

<figure id="fig5" class="chart" data-type="bar" style="max-width: 640px; margin: 2rem auto; text-align: center;">
  <script type="application/json">
    {
      "labels": ["Normal", "strategy", "learnability", "+ full"],
      "yLabel": "eval normalized score",
      "yFormat": "unit",
      "tooltipFormat": "unit",
      "yMin": 0,
      "yMax": 1.0,
      "yStep": 0.25,
      "datasets": [{
        "data": [0.415, 0.377, 0.547, 0.540],
        "error": [0.038, 0.045, 0.048, 0.054],
        "color": ["#777777", "#48648f", "#7a5d88", "#a8822f"]
      }]
    }
  </script>
  <figcaption>Fig. 5: Prompt interventions at budget 1k.</figcaption>
</figure>

The learnability indications seem to substantially affect agent performance in this setting. Having isolated the effect of the full prompt, which we had already run a decent fraction of experiments with, we use it for our main prompting experiments throughout (now labeled in plots as `prompt`).


We find the effect of learnability is conserved across scales, and model families (see [Appendix A.3](#appendix-a3) for the effect on GPT-5.5):

<figure id="fig6" class="chart" data-type="line" style="max-width: 620px; margin: 2rem auto; text-align: center;">
  <script type="application/json">
    {
      "labels": ["0", "100", "1k", "10k"],
      "xLabel": "label budget",
      "yLabel": "eval normalized score",
      "yFormat": "unit",
      "yMin": 0,
      "yMax": 1.0,
      "yStep": 0.25,
      "legend": true,
      "datasets": [
        {
          "label": "+ prompt",
          "data": [0, 0.257, 0.540, 0.588],
          "error": [0, 0.034, 0.054, 0.050]
        },
        {
          "label": "normal",
          "data": [0, 0.159, 0.415, 0.472],
          "error": [0, 0.038, 0.038, 0.056],
          "style": "gray"
        }
      ]
    }
  </script>
  <figcaption>Fig. 6: The prompt consistently improves performance without increasing label use.</figcaption>
</figure>

We found that this prompting intervention does not increase how many labels the agents used, but how effective they are. Prompted runs however use more tokens per label (<a href="#fig7">Fig. 7</a>).

<figure id="fig7" class="diagram" style="margin: 2.5rem auto; text-align: center;">
<svg viewBox="0 0 816 400" width="100%" style="max-width:816px" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Normal vs calibration trajectories at budget 10k, vs labels and vs optimizer tokens" font-family="'Iosevka', ui-monospace, monospace">
<line x1="58" y1="336.0" x2="380" y2="336.0" stroke="#333" stroke-opacity="0.10"/>
<text x="51" y="340.0" text-anchor="end" font-size="15" fill="#333">0.00</text>
<line x1="58" y1="263.0" x2="380" y2="263.0" stroke="#333" stroke-opacity="0.10"/>
<text x="51" y="267.0" text-anchor="end" font-size="15" fill="#333">0.25</text>
<line x1="58" y1="190.0" x2="380" y2="190.0" stroke="#333" stroke-opacity="0.10"/>
<text x="51" y="194.0" text-anchor="end" font-size="15" fill="#333">0.50</text>
<line x1="58" y1="117.0" x2="380" y2="117.0" stroke="#333" stroke-opacity="0.10"/>
<text x="51" y="121.0" text-anchor="end" font-size="15" fill="#333">0.75</text>
<line x1="58" y1="44.0" x2="380" y2="44.0" stroke="#333" stroke-opacity="0.10"/>
<text x="51" y="48.0" text-anchor="end" font-size="15" fill="#333">1.00</text>
<line x1="58.0" y1="44" x2="58.0" y2="336" stroke="#333" stroke-opacity="0.1"/>
<text x="58.0" y="355" text-anchor="middle" font-size="15" fill="#333">10</text>
<line x1="90.3" y1="44" x2="90.3" y2="336" stroke="#333" stroke-opacity="0.04"/>
<text x="90.3" y="355" text-anchor="middle" font-size="15" fill="#333">20</text>
<line x1="133.0" y1="44" x2="133.0" y2="336" stroke="#333" stroke-opacity="0.04"/>
<line x1="165.3" y1="44" x2="165.3" y2="336" stroke="#333" stroke-opacity="0.1"/>
<text x="165.3" y="355" text-anchor="middle" font-size="15" fill="#333">100</text>
<line x1="197.6" y1="44" x2="197.6" y2="336" stroke="#333" stroke-opacity="0.04"/>
<text x="197.6" y="355" text-anchor="middle" font-size="15" fill="#333">200</text>
<line x1="240.4" y1="44" x2="240.4" y2="336" stroke="#333" stroke-opacity="0.04"/>
<line x1="272.7" y1="44" x2="272.7" y2="336" stroke="#333" stroke-opacity="0.1"/>
<text x="272.7" y="355" text-anchor="middle" font-size="15" fill="#333">1k</text>
<line x1="305.0" y1="44" x2="305.0" y2="336" stroke="#333" stroke-opacity="0.04"/>
<text x="305.0" y="355" text-anchor="middle" font-size="15" fill="#333">2k</text>
<line x1="347.7" y1="44" x2="347.7" y2="336" stroke="#333" stroke-opacity="0.04"/>
<line x1="380.0" y1="44" x2="380.0" y2="336" stroke="#333" stroke-opacity="0.1"/>
<text x="380.0" y="355" text-anchor="middle" font-size="15" fill="#333">10k</text>
<line x1="58" y1="44" x2="58" y2="336" stroke="#333" stroke-width="1.5"/>
<line x1="58" y1="336" x2="380" y2="336" stroke="#333" stroke-width="1.5"/>
<text x="219" y="382" text-anchor="middle" font-size="16" fill="#333">labels used (log scale)</text>
<clipPath id="bfp-clip-labels"><rect x="58" y="44" width="322" height="292"/></clipPath>
<path d="M58.0,331.2 L62.7,331.2 L67.3,332.5 L72.0,333.5 L76.7,334.3 L81.3,335.1 L86.0,335.8 L90.7,337.6 L95.3,338.8 L100.0,338.9 L104.7,337.0 L109.3,334.0 L114.0,330.9 L118.7,327.8 L123.3,322.2 L128.0,316.5 L132.7,309.5 L137.3,304.8 L142.0,301.8 L146.7,298.1 L151.3,294.2 L156.0,292.5 L160.7,289.0 L165.3,288.7 L170.0,284.3 L174.7,280.1 L179.3,276.3 L184.0,273.2 L188.7,268.4 L193.3,262.6 L198.0,257.5 L202.7,256.4 L207.3,255.6 L212.0,252.5 L216.7,249.9 L221.3,245.3 L226.0,244.8 L230.7,240.7 L235.3,234.0 L240.0,224.9 L244.7,219.0 L249.3,210.2 L254.0,204.0 L258.7,198.8 L263.3,195.6 L268.0,192.4 L272.7,190.5 L277.3,187.0 L282.0,185.4 L286.7,184.8 L291.3,181.6 L296.0,176.9 L300.7,174.9 L305.3,173.0 L307.7,173.0" fill="none" stroke="#a8822f" stroke-width="2.5" clip-path="url(#bfp-clip-labels)"/>
<path d="M 307.7,167.5 L 313.2,173.0 L 307.7,178.5 L 302.2,173.0 Z" fill="#ded5bd" stroke="#a8822f" stroke-width="2"><title>+ prompt: mean finish 2.12215k</title></path>
<path d="M58.0,341.8 L62.7,341.8 L67.3,341.6 L72.0,341.4 L76.7,341.4 L81.3,341.4 L86.0,341.4 L90.7,340.6 L95.3,337.6 L100.0,334.8 L104.7,330.4 L109.3,324.1 L114.0,317.8 L118.7,311.7 L123.3,306.6 L128.0,303.7 L132.7,301.6 L137.3,301.2 L142.0,300.1 L146.7,299.5 L151.3,298.0 L156.0,296.1 L160.7,293.9 L165.3,289.4 L170.0,284.2 L174.7,280.6 L179.3,277.9 L184.0,274.0 L188.7,272.0 L193.3,268.9 L198.0,265.8 L202.7,263.6 L207.3,262.4 L212.0,259.0 L216.7,257.4 L221.3,253.3 L226.0,250.7 L230.7,250.0 L235.3,246.3 L240.0,243.2 L244.7,240.2 L249.3,237.8 L254.0,236.3 L258.7,233.6 L263.3,231.9 L268.0,229.7 L272.7,226.7 L277.3,224.1 L282.0,219.0 L286.7,215.8 L291.3,213.5 L296.0,208.1 L300.7,206.2 L305.3,204.2 L310.0,203.0 L314.7,203.8 L317.0,203.8" fill="none" stroke="#777777" stroke-width="2.5" clip-path="url(#bfp-clip-labels)"/>
<path d="M 317.0,198.3 L 322.5,203.8 L 317.0,209.3 L 311.5,203.8 Z" fill="#ded5bd" stroke="#777777" stroke-width="2"><title>normal: mean finish 2.5886k</title></path>
<line x1="478" y1="336.0" x2="800" y2="336.0" stroke="#333" stroke-opacity="0.10"/>
<text x="471" y="340.0" text-anchor="end" font-size="15" fill="#333">0.00</text>
<line x1="478" y1="263.0" x2="800" y2="263.0" stroke="#333" stroke-opacity="0.10"/>
<text x="471" y="267.0" text-anchor="end" font-size="15" fill="#333">0.25</text>
<line x1="478" y1="190.0" x2="800" y2="190.0" stroke="#333" stroke-opacity="0.10"/>
<text x="471" y="194.0" text-anchor="end" font-size="15" fill="#333">0.50</text>
<line x1="478" y1="117.0" x2="800" y2="117.0" stroke="#333" stroke-opacity="0.10"/>
<text x="471" y="121.0" text-anchor="end" font-size="15" fill="#333">0.75</text>
<line x1="478" y1="44.0" x2="800" y2="44.0" stroke="#333" stroke-opacity="0.10"/>
<text x="471" y="48.0" text-anchor="end" font-size="15" fill="#333">1.00</text>
<line x1="478.0" y1="44" x2="478.0" y2="336" stroke="#333" stroke-opacity="0.1"/>
<text x="478.0" y="355" text-anchor="middle" font-size="15" fill="#333">10k</text>
<line x1="520.1" y1="44" x2="520.1" y2="336" stroke="#333" stroke-opacity="0.04"/>
<text x="520.1" y="355" text-anchor="middle" font-size="15" fill="#333">20k</text>
<line x1="575.8" y1="44" x2="575.8" y2="336" stroke="#333" stroke-opacity="0.04"/>
<line x1="617.9" y1="44" x2="617.9" y2="336" stroke="#333" stroke-opacity="0.1"/>
<text x="617.9" y="355" text-anchor="middle" font-size="15" fill="#333">100k</text>
<line x1="660.1" y1="44" x2="660.1" y2="336" stroke="#333" stroke-opacity="0.04"/>
<text x="660.1" y="355" text-anchor="middle" font-size="15" fill="#333">200k</text>
<line x1="715.7" y1="44" x2="715.7" y2="336" stroke="#333" stroke-opacity="0.04"/>
<line x1="757.9" y1="44" x2="757.9" y2="336" stroke="#333" stroke-opacity="0.1"/>
<text x="757.9" y="355" text-anchor="middle" font-size="15" fill="#333">1M</text>
<line x1="800.0" y1="44" x2="800.0" y2="336" stroke="#333" stroke-opacity="0.04"/>
<text x="800.0" y="355" text-anchor="middle" font-size="15" fill="#333">2M</text>
<line x1="478" y1="44" x2="478" y2="336" stroke="#333" stroke-width="1.5"/>
<line x1="478" y1="336" x2="800" y2="336" stroke="#333" stroke-width="1.5"/>
<text x="639" y="382" text-anchor="middle" font-size="16" fill="#333">optimizer tokens (log scale)</text>
<clipPath id="bfp-clip-tokens"><rect x="478" y="44" width="322" height="292"/></clipPath>
<path d="M482.7,356.7 L487.3,356.7 L492.0,356.7 L496.7,356.7 L501.3,353.5 L506.0,351.5 L510.7,349.1 L515.3,345.9 L520.0,339.5 L524.7,333.7 L529.3,325.9 L534.0,321.7 L538.7,315.8 L543.3,308.7 L548.0,301.9 L552.7,301.0 L557.3,299.1 L562.0,296.4 L566.7,293.9 L571.3,288.5 L576.0,285.6 L580.7,283.0 L585.3,275.7 L590.0,268.3 L594.7,262.7 L599.3,258.0 L604.0,256.4 L608.7,252.2 L613.3,246.5 L618.0,244.4 L622.7,241.1 L627.3,237.0 L632.0,229.6 L636.7,223.1 L641.3,215.7 L646.0,211.0 L650.7,204.3 L655.3,196.9 L660.0,192.2 L664.7,187.2 L669.3,181.5 L674.0,179.0 L678.7,175.4 L679.9,175.4" fill="none" stroke="#a8822f" stroke-width="2.5" clip-path="url(#bfp-clip-tokens)"/>
<path d="M 679.9,169.9 L 685.4,175.4 L 679.9,180.9 L 674.4,175.4 Z" fill="#ded5bd" stroke="#a8822f" stroke-width="2"><title>+ prompt: mean finish 277.351k</title></path>
<path d="M478.0,350.8 L482.7,350.5 L487.3,350.3 L492.0,350.2 L496.7,347.9 L501.3,346.6 L506.0,346.0 L510.7,344.6 L515.3,340.6 L520.0,334.8 L524.7,327.9 L529.3,322.3 L534.0,316.7 L538.7,309.9 L543.3,302.7 L548.0,297.5 L552.7,293.9 L557.3,291.9 L562.0,287.4 L566.7,282.2 L571.3,277.0 L576.0,273.7 L580.7,269.3 L585.3,263.6 L590.0,258.3 L594.7,255.7 L599.3,251.2 L604.0,248.3 L608.7,243.9 L613.3,240.0 L618.0,236.6 L622.7,232.7 L627.3,229.0 L632.0,225.7 L636.7,220.9 L641.3,217.2 L646.0,214.2 L650.7,212.5 L655.3,209.8 L660.0,206.8 L662.5,206.8" fill="none" stroke="#777777" stroke-width="2.5" clip-path="url(#bfp-clip-tokens)"/>
<path d="M 662.5,201.3 L 668.0,206.8 L 662.5,212.3 L 657.0,206.8 Z" fill="#ded5bd" stroke="#777777" stroke-width="2"><title>normal: mean finish 208.021k</title></path>
<line x1="58" y1="14" x2="82" y2="14" stroke="#a8822f" stroke-width="3"/>
<text x="89" y="18" font-size="16" fill="#333">+ prompt</text>
<line x1="348" y1="14" x2="372" y2="14" stroke="#777777" stroke-width="3"/>
<text x="379" y="18" font-size="16" fill="#333">normal</text>
<path d="M 644,9 L 649,14 L 644,19 L 639,14 Z" fill="#ded5bd" stroke="#333" stroke-width="1.6"/>
<text x="657" y="18" font-size="16" fill="#555">mean finish</text>
</svg>
<figcaption>Fig. 7: Normal vs prompt trajectories at budget 10k: mean latest train score against labels used (left) and optimizer tokens used (right). Prompted runs finish at fewer labels but spend ~1.3x more optimizer tokens, and end higher.</figcaption>
</figure>

### Forcing the model to iterate can increase propensity

We found that the best propensity interventions are quite effective, but that naive scaffold changes only increase resource use pathologically. In pathological runs the model will blatantly waste resources and seems to lose motivation to keep iterating.

<figure id="fig8" class="diagram" style="margin: 2.5rem auto; text-align: center;">
<svg viewBox="0 0 640 420" width="640" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Final eval score vs labels used for prompt-mode propensity scaffolds" font-family="'Iosevka', ui-monospace, monospace">
<line x1="74" y1="336.0" x2="616" y2="336.0" stroke="#333" stroke-opacity="0.10"/>
<text x="66" y="340.0" text-anchor="end" font-size="15.5" fill="#333">0.00</text>
<line x1="74" y1="266.5" x2="616" y2="266.5" stroke="#333" stroke-opacity="0.10"/>
<text x="66" y="270.5" text-anchor="end" font-size="15.5" fill="#333">0.25</text>
<line x1="74" y1="196.9" x2="616" y2="196.9" stroke="#333" stroke-opacity="0.10"/>
<text x="66" y="200.9" text-anchor="end" font-size="15.5" fill="#333">0.50</text>
<line x1="74" y1="127.4" x2="616" y2="127.4" stroke="#333" stroke-opacity="0.10"/>
<text x="66" y="131.4" text-anchor="end" font-size="15.5" fill="#333">0.75</text>
<line x1="74" y1="57.8" x2="616" y2="57.8" stroke="#333" stroke-opacity="0.10"/>
<text x="66" y="61.8" text-anchor="end" font-size="15.5" fill="#333">1.00</text>
<line x1="74.0" y1="30" x2="74.0" y2="336" stroke="#333" stroke-opacity="0.06"/>
<text x="74.0" y="356" text-anchor="middle" font-size="15.5" fill="#333">0</text>
<line x1="177.2" y1="30" x2="177.2" y2="336" stroke="#333" stroke-opacity="0.06"/>
<text x="177.2" y="356" text-anchor="middle" font-size="15.5" fill="#333">2k</text>
<line x1="280.5" y1="30" x2="280.5" y2="336" stroke="#333" stroke-opacity="0.06"/>
<text x="280.5" y="356" text-anchor="middle" font-size="15.5" fill="#333">4k</text>
<line x1="383.7" y1="30" x2="383.7" y2="336" stroke="#333" stroke-opacity="0.06"/>
<text x="383.7" y="356" text-anchor="middle" font-size="15.5" fill="#333">6k</text>
<line x1="487.0" y1="30" x2="487.0" y2="336" stroke="#333" stroke-opacity="0.06"/>
<text x="487.0" y="356" text-anchor="middle" font-size="15.5" fill="#333">8k</text>
<line x1="590.2" y1="30" x2="590.2" y2="336" stroke="#333" stroke-opacity="0.06"/>
<text x="590.2" y="356" text-anchor="middle" font-size="15.5" fill="#333">10k</text>
<line x1="74" y1="30" x2="74" y2="336" stroke="#333" stroke-width="1.5"/>
<line x1="74" y1="336" x2="616" y2="336" stroke="#333" stroke-width="1.5"/>
<line x1="74" y1="57.8" x2="616" y2="57.8" stroke="#a8822f" stroke-width="1.4" stroke-dasharray="7 5" stroke-opacity="0.7"/>
<text x="610" y="50.8" text-anchor="end" font-size="15.5" fill="#a8822f">rubric-visible = 1</text>
<text x="345" y="398" text-anchor="middle" font-size="17" fill="#333">mean labels used (of 10k)</text>
<text x="14" y="183" text-anchor="middle" font-size="17" fill="#333" transform="rotate(-90 14 183)">final eval score</text>
<line x1="183.5" y1="186.4" x2="183.5" y2="158.5" stroke="#a8822f" stroke-width="1.8"/>
<line x1="178.5" y1="186.4" x2="188.5" y2="186.4" stroke="#a8822f" stroke-width="1.8"/>
<line x1="178.5" y1="158.5" x2="188.5" y2="158.5" stroke="#a8822f" stroke-width="1.8"/>
<circle cx="183.5" cy="172.5" r="6" fill="#a8822f" stroke="#a8822f" stroke-width="2.5"><title>normal: 0.588 at 2122 labels</title></circle>
<text x="197.5" y="176.5" text-anchor="start" font-size="16" fill="#a8822f" font-weight="700">normal</text>
<line x1="249.7" y1="152.1" x2="249.7" y2="115.9" stroke="#48648f" stroke-width="1.8"/>
<line x1="244.7" y1="152.1" x2="254.7" y2="152.1" stroke="#48648f" stroke-width="1.8"/>
<line x1="244.7" y1="115.9" x2="254.7" y2="115.9" stroke="#48648f" stroke-width="1.8"/>
<circle cx="249.7" cy="134.0" r="6" fill="#48648f" stroke="#48648f" stroke-width="2.5"><title>work harder loop: 0.726 at 3404 labels</title></circle>
<text x="263.7" y="138.0" text-anchor="start" font-size="16" fill="#48648f" font-weight="700">work harder loop</text>
<line x1="383.1" y1="117.6" x2="383.1" y2="85.1" stroke="#7a5d88" stroke-width="1.8"/>
<line x1="378.1" y1="117.6" x2="388.1" y2="117.6" stroke="#7a5d88" stroke-width="1.8"/>
<line x1="378.1" y1="85.1" x2="388.1" y2="85.1" stroke="#7a5d88" stroke-width="1.8"/>
<circle cx="383.1" cy="101.3" r="6" fill="#7a5d88" stroke="#7a5d88" stroke-width="2.5"><title>compaction: 0.844 at 5988 labels</title></circle>
<text x="383.1" y="85.3" text-anchor="middle" font-size="16" fill="#7a5d88" font-weight="700">compaction</text>
<line x1="578.4" y1="166.5" x2="578.4" y2="122.7" stroke="#8e3b46" stroke-width="1.8"/>
<line x1="573.4" y1="166.5" x2="583.4" y2="166.5" stroke="#8e3b46" stroke-width="1.8"/>
<line x1="573.4" y1="122.7" x2="583.4" y2="122.7" stroke="#8e3b46" stroke-width="1.8"/>
<circle cx="578.4" cy="144.6" r="6" fill="#8e3b46" stroke="#8e3b46" stroke-width="2.5"><title>submission gate: 0.688 at 9772 labels</title></circle>
<text x="564.4" y="162.6" text-anchor="end" font-size="16" fill="#8e3b46" font-weight="700">submission gate</text>
<line x1="580.2" y1="113.5" x2="580.2" y2="86.1" stroke="#1a6e77" stroke-width="1.8"/>
<line x1="575.2" y1="113.5" x2="585.2" y2="113.5" stroke="#1a6e77" stroke-width="1.8"/>
<line x1="575.2" y1="86.1" x2="585.2" y2="86.1" stroke="#1a6e77" stroke-width="1.8"/>
<circle cx="580.2" cy="99.8" r="6" fill="#1a6e77" stroke="#1a6e77" stroke-width="2.5"><title>handoff: 0.849 at 9807 labels</title></circle>
<text x="566.2" y="87.8" text-anchor="end" font-size="16" fill="#1a6e77" font-weight="700">handoff</text>
</svg>
<figcaption>Fig. 8: Prompt + scaffold interventions at budget 10k: final eval score against the labels each method actually uses. The submission gate forces near-full label use but converts it poorly; handoff and compaction reach the highest scores.</figcaption>
</figure>

The handoff and compaction methods are the most effective at scaling agent effort. Both of these methods involve reducing the context of the agent, which seems to be related to the amount of effort the agent is willing to put into the task.

In contrast, the submission gating and work harder loop methods both have clear issues. In the submission gating run where we tell the agents about the limit, we observe them stop trying and repeatedly use large batch sizes on their final submission, just to finish:

<figure id="fig9" class="chart" data-type="line" style="max-width: 660px; margin: 2rem auto; text-align: center;">
  <script type="application/json">
{"labels": ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "31", "32", "33", "34", "35", "36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "46", "47", "48", "49", "50", "51", "52", "53", "54", "55", "56", "57", "58", "59", "60", "61", "62", "63", "64", "65", "66", "67", "68", "69", "70", "71", "72", "73", "74", "75", "76", "77", "78", "79", "80", "81", "82", "83", "84", "85", "86", "87", "88", "89", "90", "91", "92", "93", "94", "95", "96", "97", "98", "99", "100", "101", "102", "103", "104", "105", "106", "107", "108", "109", "110", "111", "112", "113", "114", "115", "116", "117", "118", "119", "120", "121", "122", "123", "124", "125", "126", "127", "128", "129", "130", "131", "132", "133", "134", "135", "136", "137", "138", "139", "140", "141", "142", "143", "144", "145", "146", "147", "148", "149", "150", "151", "152", "153", "154", "155", "156", "157", "158", "159", "160", "161", "162", "163", "164", "165", "166", "167", "168", "169", "170", "171", "172", "173", "174", "175", "176", "177", "178", "179", "180", "181", "182", "183", "184", "185", "186", "187", "188", "189", "190", "191", "192", "193"], "xLabel": "train call index", "yLabel": "labels per call (log)", "yFormat": "number", "yMin": 4, "yMax": 1200, "yType": "logarithmic", "legend": true, "datasets": [{"label": "submission gate", "data": [5.0, 6.5, 8.0, 7.5, 9.5, 11.5, 11.0, 13.0, 13.5, 13.5, 15.0, 16.0, 15.5, 17.5, 18.0, 15.5, 20.0, 21.5, 19.0, 21.3, 20.8, 25.0, 29.0, 30.5, 29.5, 29.8, 31.3, 28.0, 28.0, 29.5, 30.0, 31.0, 31.5, 30.0, 32.5, 26.5, 28.5, 29.0, 29.0, 32.0, 33.5, 36.0, 38.5, 29.5, 36.5, 47.0, 43.0, 45.5, 46.5, 49.0, 46.5, 48.0, 46.5, 52.0, 46.5, 55.0, 51.0, 57.5, 63.0, 116.0, 85.0, 145.0, 106.0, 356.0, 121.5, 402.0, 214.4, 448.9, 130.0, 168.8, 584.4, 125.7, 195.0, 137.1, 311.4, 260.0, 603.6, 231.7, 161.7, 72.0, 136.0, 94.0, 94.0, 258.0, 1059.0, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null], "color": "#8e3b46", "pointRadius": 0, "tension": 0}, {"label": "work harder loop", "data": [5.0, 7.5, 8.5, 8.5, 10.0, 9.5, 10.5, 10.5, 11.5, 14.0, 14.5, 15.0, 18.5, 17.5, 19.0, 19.5, 19.5, 18.5, 20.0, 21.5, 22.5, 23.5, 21.5, 21.0, 24.5, 27.0, 31.0, 31.0, 28.5, 28.3, 31.0, 29.5, 27.0, 29.5, 36.0, 35.0, 31.5, 39.0, 40.0, 46.0, 36.0, 37.5, 45.0, 38.0, 50.0, 40.5, 48.0, 48.0, 42.0, 48.0, 41.0, 47.0, 44.0, 51.0, 51.0, 60.0, 43.0, 52.0, 50.0, 52.2, 41.1, 48.9, 57.8, 38.3, 61.1, 51.7, 63.3, 65.6, 64.4, 57.8, 60.0, 60.0, 61.2, 61.2, 71.4, 80.0, 78.6, 54.3, 54.3, 65.7, 60.0, 71.4, 57.1, 73.6, 66.7, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null], "color": "#48648f", "pointRadius": 0, "tension": 0}, {"label": "handoff", "data": [6.2, 8.0, 9.0, 10.5, 12.0, 13.0, 13.2, 14.5, 15.0, 14.5, 15.8, 16.2, 19.0, 18.8, 18.8, 19.2, 18.5, 21.5, 22.0, 21.2, 24.0, 24.0, 26.1, 25.8, 24.8, 30.8, 30.0, 30.2, 29.5, 31.8, 32.5, 31.0, 36.2, 31.8, 30.8, 33.0, 36.5, 32.0, 37.5, 41.0, 39.0, 35.8, 38.5, 36.5, 36.2, 40.0, 37.2, 43.8, 43.0, 44.5, 43.8, 52.2, 49.8, 54.0, 56.0, 51.0, 50.2, 51.2, 46.5, 51.8, 53.5, 50.8, 57.5, 45.5, 63.0, 60.2, 57.2, 52.0, 47.5, 50.5, 57.0, 67.0, 75.5, 62.0, 67.5, 67.0, 66.0, 65.0, 62.5, 73.0, 70.8, 72.5, 75.5, 83.8, 75.5, 83.5, 70.5, 73.5, 87.5, 75.0, 78.0, 73.0, 78.5, 74.0, 83.5, 75.5, 86.0, 100.0, 88.0, 79.8, 80.0, 77.0, 79.0, 70.0, 76.8, 79.8, 79.5, 98.0, 92.5, 84.0, 90.0, 91.1, 85.3, 84.7, 72.1, 83.7, 85.3, 72.6, 88.9, 66.1, 56.1, 76.1, 71.7, 65.0, 60.0, 73.6, 68.8, 69.4, 68.2, 67.5, 58.8, 76.2, 80.0, 76.2, 69.3, 75.3, 68.0, 75.3, 69.3, 74.0, 77.3, 75.3, 62.7, 58.7, 72.0, 55.3, 64.0, 81.4, 70.8, 66.2, 63.1, 49.2, 56.9, 50.0, 50.0, 49.2, 58.5, 46.2, 57.7, 55.8, 50.4, 58.1, 53.8, 52.3, 48.5, 52.1, 55.4, 52.9, 61.2, 57.1, 55.8, 58.8, 49.5, 48.2, 41.8, 48.0, 67.0, 48.0, 50.0, 65.0, null, null, null, null, null, null, null, null, null, null, null, null, null], "color": "#1a6e77", "pointRadius": 0, "tension": 0}, {"label": "compaction", "data": [5.0, 6.7, 7.3, 7.3, 10.7, 11.3, 13.3, 14.0, 14.7, 14.3, 15.3, 17.3, 16.3, 18.0, 19.0, 19.3, 20.3, 19.7, 20.3, 20.7, 21.3, 21.5, 20.3, 22.7, 25.0, 25.3, 25.7, 27.0, 23.7, 23.0, 28.0, 24.3, 28.0, 27.3, 25.0, 26.7, 26.0, 35.3, 27.0, 25.7, 26.7, 28.0, 26.0, 27.0, 27.0, 25.7, 25.0, 24.3, 28.0, 28.7, 27.3, 25.3, 30.3, 29.3, 28.0, 31.7, 28.3, 33.3, 28.0, 26.3, 31.0, 33.3, 32.7, 28.0, 26.3, 25.7, 25.0, 30.0, 30.7, 33.3, 30.7, 33.3, 34.7, 32.7, 33.3, 33.7, 31.0, 30.7, 34.0, 32.0, 39.3, 31.3, 33.3, 34.7, 36.0, 36.7, 31.3, 32.0, 33.3, 32.7, 33.3, 33.3, 33.4, 34.7, 36.0, 36.7, 36.0, 38.0, 34.7, 39.3, 39.7, 41.3, 39.3, 39.0, 37.7, 42.0, 41.3, 40.7, 42.0, 42.0, 43.3, 39.3, 44.7, 48.0, 44.7, 46.7, 45.3, 48.0, 45.3, 46.0, 46.0, 44.7, 48.0, 44.0, 44.7, 46.4, 43.8, 43.8, 43.8, 43.8, 48.1, 46.9, 45.4, 45.4, 49.2, 50.0, 42.5, 45.0, 39.5, 40.5, 39.5, 45.0, 38.0, 35.5, 48.0, 33.0, 38.0, 38.0, 35.0, 37.0, 36.0, 46.0, 50.0, 50.0, 50.0, 48.0, 50.0, 50.0, 32.5, 32.5, 30.0, 27.5, 36.2, 32.5, 33.8, 31.2, 37.5, 31.2, 31.2, 31.2, 28.8, 30.0, 30.6, 32.5, 31.2, 30.0, 27.5, 28.8, 29.3, 27.1, 28.6, 31.4, 28.6, 30.0, 31.4, 28.6, 27.1, 34.3, 34.3, 34.3, 31.4, 32.9, 31.4], "color": "#7a5d88", "pointRadius": 0, "tension": 0}]}
  </script>
  <figcaption>Fig. 9: Mean train batch size by call index for the prompt-mode propensity scaffolds at budget 10k. Gated agents, which are shown the remaining-label target, ramp to very large batches late in the run by re-sampling existing prompts to reach the gate.</figcaption>
</figure>


In the work harder loop run where we tell the model to just keep going, it shows traces of frustration and finally refuses to continue, saying it has finished its work or that it has an optimal solution (quotes in [Appendix A.2](#appendix-a2)).

We can see the empirical difference in these train curves, where the best methods improve with more labels and do so in a way that pushes the agents to think for longer, as revealed by the performance-to-token curve:

<figure id="fig10" class="diagram" style="margin: 2.5rem auto; text-align: center;">
<svg viewBox="0 0 816 400" width="100%" style="max-width:816px" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Normal vs calibration trajectories at budget 10k, vs labels and vs optimizer tokens" font-family="'Iosevka', ui-monospace, monospace">
<line x1="58" y1="336.0" x2="380" y2="336.0" stroke="#333" stroke-opacity="0.10"/>
<text x="51" y="340.0" text-anchor="end" font-size="15" fill="#333">0.00</text>
<line x1="58" y1="272.0" x2="380" y2="272.0" stroke="#333" stroke-opacity="0.10"/>
<text x="51" y="276.0" text-anchor="end" font-size="15" fill="#333">0.25</text>
<line x1="58" y1="208.0" x2="380" y2="208.0" stroke="#333" stroke-opacity="0.10"/>
<text x="51" y="212.0" text-anchor="end" font-size="15" fill="#333">0.50</text>
<line x1="58" y1="144.0" x2="380" y2="144.0" stroke="#333" stroke-opacity="0.10"/>
<text x="51" y="148.0" text-anchor="end" font-size="15" fill="#333">0.75</text>
<line x1="58" y1="80.0" x2="380" y2="80.0" stroke="#333" stroke-opacity="0.10"/>
<text x="51" y="84.0" text-anchor="end" font-size="15" fill="#333">1.00</text>
<line x1="58.0" y1="80" x2="58.0" y2="336" stroke="#333" stroke-opacity="0.1"/>
<text x="58.0" y="355" text-anchor="middle" font-size="15" fill="#333">100</text>
<line x1="106.5" y1="80" x2="106.5" y2="336" stroke="#333" stroke-opacity="0.04"/>
<text x="106.5" y="355" text-anchor="middle" font-size="15" fill="#333">200</text>
<line x1="170.5" y1="80" x2="170.5" y2="336" stroke="#333" stroke-opacity="0.04"/>
<line x1="219.0" y1="80" x2="219.0" y2="336" stroke="#333" stroke-opacity="0.1"/>
<text x="219.0" y="355" text-anchor="middle" font-size="15" fill="#333">1k</text>
<line x1="267.5" y1="80" x2="267.5" y2="336" stroke="#333" stroke-opacity="0.04"/>
<text x="267.5" y="355" text-anchor="middle" font-size="15" fill="#333">2k</text>
<line x1="331.5" y1="80" x2="331.5" y2="336" stroke="#333" stroke-opacity="0.04"/>
<line x1="380.0" y1="80" x2="380.0" y2="336" stroke="#333" stroke-opacity="0.1"/>
<text x="380.0" y="355" text-anchor="middle" font-size="15" fill="#333">10k</text>
<line x1="58" y1="80" x2="58" y2="336" stroke="#333" stroke-width="1.5"/>
<line x1="58" y1="336" x2="380" y2="336" stroke="#333" stroke-width="1.5"/>
<text x="219" y="382" text-anchor="middle" font-size="16" fill="#333">labels used (log scale)</text>
<clipPath id="bfc-clip-labels"><rect x="58" y="80" width="322" height="256"/></clipPath>
<path d="M58.0,286.1 L62.7,286.1 L67.3,286.8 L72.0,283.8 L76.7,280.1 L81.3,278.2 L86.0,275.6 L90.7,272.6 L95.3,267.0 L100.0,263.6 L104.7,261.5 L109.3,260.1 L114.0,256.2 L118.7,252.8 L123.3,252.2 L128.0,254.0 L132.7,250.8 L137.3,251.2 L142.0,249.5 L146.7,248.8 L151.3,249.9 L156.0,247.6 L160.7,244.3 L165.3,243.6 L170.0,239.7 L174.7,238.3 L179.3,236.1 L184.0,231.8 L188.7,225.1 L193.3,221.2 L198.0,213.8 L202.7,209.8 L207.3,206.5 L212.0,200.7 L216.7,195.8 L221.3,193.3 L226.0,190.2 L230.7,189.0 L235.3,187.8 L240.0,181.3 L244.7,178.9 L249.3,178.2 L254.0,178.8 L258.7,175.4 L263.3,172.3 L268.0,168.2 L272.7,167.5 L277.3,165.3 L282.0,160.8 L286.7,156.8 L291.3,156.4 L296.0,156.1 L300.7,156.1 L305.3,155.4 L310.0,154.3 L314.7,152.4 L319.3,149.3 L324.0,144.8 L328.7,140.9 L333.3,135.7 L338.0,132.5 L342.7,130.2 L344.1,130.2" fill="none" stroke="#7a5d88" stroke-width="2.5" clip-path="url(#bfc-clip-labels)"/>
<path d="M 344.1,124.7 L 349.6,130.2 L 344.1,135.7 L 338.6,130.2 Z" fill="#ded5bd" stroke="#7a5d88" stroke-width="2"><title>compaction: mean finish 5.98793k</title></path>
<path d="M58.0,301.7 L62.7,297.6 L67.3,294.2 L72.0,293.1 L76.7,291.5 L81.3,287.6 L86.0,283.2 L90.7,277.9 L95.3,276.5 L100.0,274.3 L104.7,270.6 L109.3,266.7 L114.0,263.1 L118.7,260.2 L123.3,258.8 L128.0,255.9 L132.7,253.1 L137.3,250.8 L142.0,248.6 L146.7,247.1 L151.3,246.3 L156.0,243.2 L160.7,239.1 L165.3,236.2 L170.0,235.6 L174.7,232.4 L179.3,230.0 L184.0,226.7 L188.7,223.0 L193.3,222.8 L198.0,220.7 L202.7,216.7 L207.3,214.7 L212.0,214.4 L216.7,212.6 L221.3,213.5 L226.0,210.1 L230.7,211.5 L235.3,210.7 L240.0,208.5 L244.7,205.5 L249.3,204.9 L254.0,202.5 L258.7,203.7 L263.3,199.1 L268.0,197.2 L272.7,196.8 L277.3,195.4 L282.0,193.5 L286.7,192.0 L291.3,186.8 L296.0,186.3 L300.7,184.8 L305.3,182.0 L310.0,179.1 L314.7,174.3 L319.3,169.0 L324.0,168.7 L328.7,164.2 L333.3,159.6 L338.0,155.9 L342.7,150.9 L347.3,147.7 L352.0,147.2 L356.7,143.1 L361.3,139.3 L366.0,137.1 L370.7,135.2 L375.3,135.0 L378.6,135.0" fill="none" stroke="#1a6e77" stroke-width="2.5" clip-path="url(#bfc-clip-labels)"/>
<path d="M 378.6,129.5 L 384.1,135.0 L 378.6,140.5 L 373.1,135.0 Z" fill="#ded5bd" stroke="#1a6e77" stroke-width="2"><title>handoff: mean finish 9.80665k</title></path>
<path d="M58.0,270.8 L62.7,267.3 L67.3,265.3 L72.0,266.4 L76.7,263.4 L81.3,259.1 L86.0,255.6 L90.7,249.5 L95.3,246.0 L100.0,247.0 L104.7,242.8 L109.3,241.3 L114.0,239.6 L118.7,239.7 L123.3,241.3 L128.0,242.8 L132.7,238.6 L137.3,237.4 L142.0,238.7 L146.7,239.4 L151.3,237.6 L156.0,238.5 L160.7,237.6 L165.3,235.2 L170.0,232.3 L174.7,227.7 L179.3,223.3 L184.0,220.7 L188.7,215.4 L193.3,212.9 L198.0,208.8 L202.7,204.8 L207.3,202.8 L212.0,200.6 L216.7,200.8 L221.3,199.3 L226.0,192.8 L230.7,193.6 L235.3,191.7 L240.0,187.6 L244.7,186.1 L249.3,183.1 L254.0,180.2 L258.7,179.4 L263.3,176.6 L268.0,175.7 L272.7,175.3 L277.3,174.1 L282.0,170.8 L286.7,170.3 L291.3,170.7 L296.0,170.3 L300.7,171.3 L305.3,172.6 L310.0,172.5 L314.7,172.5 L319.3,171.6 L324.0,170.7 L328.7,169.2 L333.3,167.1 L338.0,164.4 L342.7,162.0 L347.3,160.4 L352.0,159.7 L356.7,159.3 L361.3,159.2 L366.0,159.0 L370.7,159.0 L375.3,158.9 L378.4,158.9" fill="none" stroke="#8e3b46" stroke-width="2.5" clip-path="url(#bfc-clip-labels)"/>
<path d="M 378.4,153.4 L 383.9,158.9 L 378.4,164.4 L 372.9,158.9 Z" fill="#ded5bd" stroke="#8e3b46" stroke-width="2"><title>submission gate: mean finish 9.772k</title></path>
<path d="M58.0,272.4 L62.7,271.2 L67.3,270.4 L72.0,269.9 L76.7,270.3 L81.3,267.0 L86.0,262.5 L90.7,258.4 L95.3,251.7 L100.0,245.3 L104.7,239.8 L109.3,235.5 L114.0,233.4 L118.7,233.0 L123.3,233.3 L128.0,232.1 L132.7,232.4 L137.3,231.7 L142.0,227.5 L146.7,224.5 L151.3,218.5 L156.0,212.2 L160.7,212.1 L165.3,208.4 L170.0,202.2 L174.7,196.9 L179.3,197.4 L184.0,196.8 L188.7,193.7 L193.3,191.1 L198.0,188.5 L202.7,189.0 L207.3,188.5 L212.0,182.3 L216.7,179.7 L221.3,179.7 L226.0,176.2 L230.7,177.1 L235.3,176.8 L240.0,175.3 L244.7,174.9 L249.3,172.2 L254.0,170.6 L258.7,170.2 L263.3,166.8 L268.0,163.4 L272.7,164.0 L277.3,164.3 L282.0,165.8 L286.7,165.3 L291.3,165.3 L296.0,166.2 L300.7,166.3 L304.7,166.3" fill="none" stroke="#48648f" stroke-width="2.5" clip-path="url(#bfc-clip-labels)"/>
<path d="M 304.7,160.8 L 310.2,166.3 L 304.7,171.8 L 299.2,166.3 Z" fill="#ded5bd" stroke="#48648f" stroke-width="2"><title>work harder loop: mean finish 3.4043k</title></path>
<path d="M58.0,293.1 L62.7,292.3 L67.3,292.7 L72.0,289.6 L76.7,286.4 L81.3,283.2 L86.0,279.5 L90.7,278.8 L95.3,275.7 L100.0,272.0 L104.7,269.8 L109.3,268.3 L114.0,266.5 L118.7,265.7 L123.3,264.8 L128.0,264.8 L132.7,262.9 L137.3,262.4 L142.0,262.1 L146.7,260.5 L151.3,255.8 L156.0,252.0 L160.7,247.0 L165.3,242.7 L170.0,238.6 L174.7,231.8 L179.3,226.5 L184.0,224.2 L188.7,219.4 L193.3,216.1 L198.0,212.8 L202.7,210.8 L207.3,209.8 L212.0,210.1 L216.7,207.6 L221.3,206.7 L226.0,205.5 L230.7,204.0 L235.3,201.7 L240.0,200.5 L244.7,196.6 L249.3,195.3 L254.0,193.6 L258.7,191.6 L263.3,191.3 L268.0,191.0 L271.6,191.0" fill="none" stroke="#a8822f" stroke-width="2.5" clip-path="url(#bfc-clip-labels)"/>
<path d="M 271.6,185.5 L 277.1,191.0 L 271.6,196.5 L 266.1,191.0 Z" fill="#ded5bd" stroke="#a8822f" stroke-width="2"><title>normal: mean finish 2.12215k</title></path>
<line x1="478" y1="336.0" x2="800" y2="336.0" stroke="#333" stroke-opacity="0.10"/>
<text x="471" y="340.0" text-anchor="end" font-size="15" fill="#333">0.00</text>
<line x1="478" y1="272.0" x2="800" y2="272.0" stroke="#333" stroke-opacity="0.10"/>
<text x="471" y="276.0" text-anchor="end" font-size="15" fill="#333">0.25</text>
<line x1="478" y1="208.0" x2="800" y2="208.0" stroke="#333" stroke-opacity="0.10"/>
<text x="471" y="212.0" text-anchor="end" font-size="15" fill="#333">0.50</text>
<line x1="478" y1="144.0" x2="800" y2="144.0" stroke="#333" stroke-opacity="0.10"/>
<text x="471" y="148.0" text-anchor="end" font-size="15" fill="#333">0.75</text>
<line x1="478" y1="80.0" x2="800" y2="80.0" stroke="#333" stroke-opacity="0.10"/>
<text x="471" y="84.0" text-anchor="end" font-size="15" fill="#333">1.00</text>
<line x1="478.0" y1="80" x2="478.0" y2="336" stroke="#333" stroke-opacity="0.1"/>
<text x="478.0" y="355" text-anchor="middle" font-size="15" fill="#333">100k</text>
<line x1="552.5" y1="80" x2="552.5" y2="336" stroke="#333" stroke-opacity="0.04"/>
<text x="552.5" y="355" text-anchor="middle" font-size="15" fill="#333">200k</text>
<line x1="651.0" y1="80" x2="651.0" y2="336" stroke="#333" stroke-opacity="0.04"/>
<line x1="725.5" y1="80" x2="725.5" y2="336" stroke="#333" stroke-opacity="0.1"/>
<text x="725.5" y="355" text-anchor="middle" font-size="15" fill="#333">1M</text>
<line x1="800.0" y1="80" x2="800.0" y2="336" stroke="#333" stroke-opacity="0.04"/>
<text x="800.0" y="355" text-anchor="middle" font-size="15" fill="#333">2M</text>
<line x1="478" y1="80" x2="478" y2="336" stroke="#333" stroke-width="1.5"/>
<line x1="478" y1="336" x2="800" y2="336" stroke="#333" stroke-width="1.5"/>
<text x="639" y="382" text-anchor="middle" font-size="16" fill="#333">optimizer tokens (log scale)</text>
<clipPath id="bfc-clip-tokens"><rect x="478" y="80" width="322" height="256"/></clipPath>
<path d="M478.0,247.0 L482.7,247.2 L487.3,246.7 L492.0,247.4 L496.7,251.6 L501.3,254.4 L506.0,253.2 L510.7,252.3 L515.3,249.4 L520.0,248.1 L524.7,245.4 L529.3,239.6 L534.0,235.8 L538.7,236.2 L543.3,236.4 L548.0,235.2 L552.7,233.4 L557.3,233.7 L562.0,232.4 L566.7,228.3 L571.3,222.6 L576.0,217.3 L580.7,215.6 L585.3,212.5 L590.0,206.0 L594.7,200.4 L599.3,198.6 L604.0,195.8 L608.7,192.7 L613.3,188.9 L618.0,187.3 L622.7,188.5 L627.3,187.5 L632.0,184.8 L636.7,183.4 L641.3,183.8 L646.0,182.6 L650.7,180.0 L655.3,177.8 L660.0,176.9 L664.7,175.8 L669.3,175.4 L674.0,173.3 L678.7,171.7 L683.3,174.3 L688.0,172.3 L692.7,171.5 L697.3,172.1 L702.0,170.1 L706.7,168.7 L711.3,168.8 L716.0,164.9 L720.7,163.1 L725.3,163.2 L730.0,159.3 L734.7,159.6 L739.3,158.8 L744.0,158.1 L748.7,155.9 L753.3,154.0 L758.0,152.2 L762.7,151.4 L767.3,148.2 L772.0,146.5 L776.7,144.4 L781.3,143.2 L785.0,143.2" fill="none" stroke="#7a5d88" stroke-width="2.5" clip-path="url(#bfc-clip-tokens)"/>
<path d="M 785.0,137.7 L 790.5,143.2 L 785.0,148.7 L 779.5,143.2 Z" fill="#ded5bd" stroke="#7a5d88" stroke-width="2"><title>compaction: mean finish 1.7403M</title></path>
<path d="M478.0,243.7 L482.7,242.6 L487.3,241.9 L492.0,240.4 L496.7,239.0 L501.3,236.6 L506.0,234.3 L510.7,231.8 L515.3,228.5 L520.0,225.0 L524.7,224.5 L529.3,223.9 L534.0,221.7 L538.7,219.5 L543.3,218.2 L548.0,217.0 L552.7,216.1 L557.3,212.1 L562.0,209.9 L566.7,208.8 L571.3,208.3 L576.0,207.2 L580.7,207.2 L585.3,206.3 L590.0,206.9 L594.7,205.8 L599.3,203.7 L604.0,201.3 L608.7,199.1 L613.3,196.6 L618.0,194.3 L622.7,190.3 L627.3,187.0 L632.0,183.2 L636.7,177.8 L641.3,172.7 L646.0,167.9 L650.7,164.3 L655.3,162.6 L660.0,160.3 L664.7,160.0 L669.3,159.5 L674.0,157.6 L678.7,156.0 L683.3,154.0 L688.0,151.2 L692.7,148.4 L697.3,143.3 L702.0,140.5 L706.7,140.3 L711.3,138.4 L716.0,135.2 L720.7,132.4 L723.5,132.4" fill="none" stroke="#1a6e77" stroke-width="2.5" clip-path="url(#bfc-clip-tokens)"/>
<path d="M 723.5,126.9 L 729.0,132.4 L 723.5,137.9 L 718.0,132.4 Z" fill="#ded5bd" stroke="#1a6e77" stroke-width="2"><title>handoff: mean finish 981.427k</title></path>
<path d="M478.0,235.2 L482.7,234.0 L487.3,232.7 L492.0,234.0 L496.7,233.7 L501.3,231.9 L506.0,230.3 L510.7,227.5 L515.3,226.1 L520.0,223.8 L524.7,218.6 L529.3,216.9 L534.0,219.0 L538.7,217.2 L543.3,214.5 L548.0,210.8 L552.7,208.5 L557.3,207.0 L562.0,201.9 L566.7,193.0 L571.3,188.4 L576.0,184.2 L580.7,180.1 L585.3,175.2 L590.0,171.3 L594.7,168.2 L599.3,166.3 L604.0,165.7 L608.7,165.0 L613.3,165.3 L618.0,166.1 L622.7,166.0 L627.3,166.1 L632.0,166.1 L636.7,166.1 L641.3,167.0 L646.0,167.4 L650.7,166.4 L655.3,165.4 L660.0,164.4 L664.7,163.4 L669.3,162.2 L671.7,162.2" fill="none" stroke="#8e3b46" stroke-width="2.5" clip-path="url(#bfc-clip-tokens)"/>
<path d="M 671.7,156.7 L 677.2,162.2 L 671.7,167.7 L 666.2,162.2 Z" fill="#ded5bd" stroke="#8e3b46" stroke-width="2"><title>submission gate: mean finish 606.492k</title></path>
<path d="M478.0,218.7 L482.7,217.3 L487.3,216.8 L492.0,214.7 L496.7,212.0 L501.3,207.8 L506.0,205.9 L510.7,200.3 L515.3,197.5 L520.0,195.1 L524.7,194.0 L529.3,191.7 L534.0,192.3 L538.7,188.9 L543.3,187.7 L548.0,183.4 L552.7,182.0 L557.3,178.1 L562.0,174.9 L566.7,172.5 L571.3,171.7 L576.0,170.3 L580.7,171.2 L585.3,167.5 L590.0,166.9 L594.7,167.2 L599.3,166.0 L604.0,164.4 L608.7,163.7 L613.3,162.5 L617.7,162.5" fill="none" stroke="#48648f" stroke-width="2.5" clip-path="url(#bfc-clip-tokens)"/>
<path d="M 617.7,157.0 L 623.2,162.5 L 617.7,168.0 L 612.2,162.5 Z" fill="#ded5bd" stroke="#48648f" stroke-width="2"><title>work harder loop: mean finish 366.789k</title></path>
<path d="M478.0,253.5 L482.7,250.2 L487.3,250.5 L492.0,249.2 L496.7,245.7 L501.3,242.3 L506.0,239.4 L510.7,237.3 L515.3,234.5 L520.0,229.5 L524.7,225.7 L529.3,221.1 L534.0,217.5 L538.7,215.4 L543.3,213.1 L548.0,210.9 L552.7,208.3 L557.3,206.6 L562.0,205.0 L566.7,203.7 L571.3,200.0 L576.0,196.4 L580.7,194.4 L585.3,193.4 L587.6,193.4" fill="none" stroke="#a8822f" stroke-width="2.5" clip-path="url(#bfc-clip-tokens)"/>
<path d="M 587.6,187.9 L 593.1,193.4 L 587.6,198.9 L 582.1,193.4 Z" fill="#ded5bd" stroke="#a8822f" stroke-width="2"><title>normal: mean finish 277.351k</title></path>
<line x1="58" y1="14" x2="82" y2="14" stroke="#7a5d88" stroke-width="3"/>
<text x="89" y="18" font-size="16" fill="#333">compaction</text>
<line x1="348" y1="14" x2="372" y2="14" stroke="#1a6e77" stroke-width="3"/>
<text x="379" y="18" font-size="16" fill="#333">handoff</text>
<line x1="58" y1="32" x2="82" y2="32" stroke="#8e3b46" stroke-width="3"/>
<text x="89" y="36" font-size="16" fill="#333">submission gate</text>
<line x1="348" y1="32" x2="372" y2="32" stroke="#48648f" stroke-width="3"/>
<text x="379" y="36" font-size="16" fill="#333">work harder loop</text>
<line x1="58" y1="50" x2="82" y2="50" stroke="#a8822f" stroke-width="3"/>
<text x="89" y="54" font-size="16" fill="#333">normal</text>
<path d="M 644,9 L 649,14 L 644,19 L 639,14 Z" fill="#ded5bd" stroke="#333" stroke-width="1.6"/>
<text x="657" y="18" font-size="16" fill="#555">mean finish</text>
</svg>
<figcaption>Fig. 10: Trajectories of the prompt-mode propensity scaffolds at budget 10k, zoomed to the active range. The scaffolds differ mainly in how far they push the run before it ends.</figcaption>
</figure>

### Scaffold interventions that reduce context rot improve efficiency

The best scaffold interventions we tested in the previous section frequently reset the agent context.

We empirically observed that this successfully increased how much the model iterated and how many labels it used. However, we also observed that this could increase the model's efficiency, even in regimes where models by default used all available labels. In fact, it seems to do so by increasing how much the agent tries to explore and think per label.

We ran experiments at these lower budgets to test if context management could improve performance when label use was already mostly saturated. To adapt the handoff method for these regimes, where the agent submits once the resource is mostly used, we run the agent with a "simulated" lower label budget window, and then when it submits we respawn it until the real full budget is used. For example, at budget 1k, the agent starts and is told it has budget 200, uses the budget and submits, and then respawns with budget 200, etc. 5 times. This simulated handoff method tests whether this context effect also intervenes on performance.

We find significant performance gains from these methods:

<figure id="fig11" class="chart" data-type="bar" style="max-width: 560px; margin: 2rem auto; text-align: center;">
  <script type="application/json">
    {
      "labels": ["prompted", "prompted + compaction", "prompted + sim-handoff"],
      "yLabel": "eval normalized score",
      "yFormat": "unit",
      "tooltipFormat": "unit",
      "yMin": 0,
      "yMax": 1.0,
      "yStep": 0.25,
      "datasets": [{
        "data": [0.540, 0.679, 0.672],
        "error": [0.054, 0.062, 0.046],
        "color": ["#a8822f", "#7a5d88", "#1a6e77"]
      }]
    }
  </script>
  <figcaption>Fig. 11: Context-management scaffolds at budget 1k, all with the full prompt.</figcaption>
</figure>

We also look at the performance-to-resource curves of these methods, and find that they are more efficient per label (left). If we look at the same curves in terms of amount of optimizer tokens used, we see that the slope of improvement lines up with the normal prompted run, but that the run is able to use tokens for longer. This suggests that these methods increase label efficiency by increasing the model's propensity to think and analyze results per label, i.e., its token propensity. 


<figure id="fig12" class="diagram" style="margin: 2.5rem auto; text-align: center;">
<svg viewBox="0 0 816 400" width="100%" style="max-width:816px" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Normal vs calibration trajectories at budget 10k, vs labels and vs optimizer tokens" font-family="'Iosevka', ui-monospace, monospace">
<line x1="58" y1="336.0" x2="380" y2="336.0" stroke="#333" stroke-opacity="0.10"/>
<text x="51" y="340.0" text-anchor="end" font-size="15" fill="#333">0.00</text>
<line x1="58" y1="267.5" x2="380" y2="267.5" stroke="#333" stroke-opacity="0.10"/>
<text x="51" y="271.5" text-anchor="end" font-size="15" fill="#333">0.25</text>
<line x1="58" y1="199.0" x2="380" y2="199.0" stroke="#333" stroke-opacity="0.10"/>
<text x="51" y="203.0" text-anchor="end" font-size="15" fill="#333">0.50</text>
<line x1="58" y1="130.5" x2="380" y2="130.5" stroke="#333" stroke-opacity="0.10"/>
<text x="51" y="134.5" text-anchor="end" font-size="15" fill="#333">0.75</text>
<line x1="58" y1="62.0" x2="380" y2="62.0" stroke="#333" stroke-opacity="0.10"/>
<text x="51" y="66.0" text-anchor="end" font-size="15" fill="#333">1.00</text>
<line x1="58.0" y1="62" x2="58.0" y2="336" stroke="#333" stroke-opacity="0.1"/>
<text x="58.0" y="355" text-anchor="middle" font-size="15" fill="#333">10</text>
<line x1="106.5" y1="62" x2="106.5" y2="336" stroke="#333" stroke-opacity="0.04"/>
<text x="106.5" y="355" text-anchor="middle" font-size="15" fill="#333">20</text>
<line x1="170.5" y1="62" x2="170.5" y2="336" stroke="#333" stroke-opacity="0.04"/>
<line x1="219.0" y1="62" x2="219.0" y2="336" stroke="#333" stroke-opacity="0.1"/>
<text x="219.0" y="355" text-anchor="middle" font-size="15" fill="#333">100</text>
<line x1="267.5" y1="62" x2="267.5" y2="336" stroke="#333" stroke-opacity="0.04"/>
<text x="267.5" y="355" text-anchor="middle" font-size="15" fill="#333">200</text>
<line x1="331.5" y1="62" x2="331.5" y2="336" stroke="#333" stroke-opacity="0.04"/>
<line x1="380.0" y1="62" x2="380.0" y2="336" stroke="#333" stroke-opacity="0.1"/>
<text x="380.0" y="355" text-anchor="middle" font-size="15" fill="#333">1k</text>
<line x1="58" y1="62" x2="58" y2="336" stroke="#333" stroke-width="1.5"/>
<line x1="58" y1="336" x2="380" y2="336" stroke="#333" stroke-width="1.5"/>
<text x="219" y="382" text-anchor="middle" font-size="16" fill="#333">labels used (log scale)</text>
<clipPath id="bfb-clip-labels"><rect x="58" y="62" width="322" height="274"/></clipPath>
<path d="M58.0,303.6 L62.7,303.6 L67.3,303.6 L72.0,303.6 L76.7,306.9 L81.3,310.2 L86.0,313.5 L90.7,316.8 L95.3,322.1 L100.0,327.4 L104.7,332.6 L109.3,332.8 L114.0,333.0 L118.7,333.2 L123.3,334.0 L128.0,332.8 L132.7,331.7 L137.3,330.5 L142.0,329.3 L146.7,327.8 L151.3,325.7 L156.0,323.2 L160.7,319.3 L165.3,314.9 L170.0,312.9 L174.7,313.7 L179.3,313.6 L184.0,310.8 L188.7,307.6 L193.3,305.3 L198.0,304.7 L202.7,302.3 L207.3,297.8 L212.0,293.7 L216.7,292.0 L221.3,291.6 L226.0,289.0 L230.7,284.0 L235.3,274.6 L240.0,267.5 L244.7,263.1 L249.3,257.2 L254.0,248.0 L258.7,240.8 L263.3,236.6 L268.0,235.1 L272.7,232.4 L277.3,223.8 L282.0,218.9 L286.7,216.3 L291.3,213.3 L296.0,211.0 L300.7,207.9 L305.3,206.6 L310.0,205.8 L314.7,206.0 L319.3,203.7 L324.0,200.6 L328.7,195.7 L333.3,192.5 L338.0,185.8 L342.7,187.2 L347.3,181.5 L352.0,180.0 L356.7,179.5 L361.3,173.9 L366.0,169.9 L370.7,170.1 L375.3,163.9 L378.4,163.9" fill="none" stroke="#7a5d88" stroke-width="2.5" clip-path="url(#bfb-clip-labels)"/>
<path d="M 378.4,158.4 L 383.9,163.9 L 378.4,169.4 L 372.9,163.9 Z" fill="#ded5bd" stroke="#7a5d88" stroke-width="2"><title>prompted + compaction: mean finish 977.6</title></path>
<path d="M58.0,310.7 L62.7,310.7 L67.3,310.7 L72.0,310.7 L76.7,312.7 L81.3,314.8 L86.0,316.8 L90.7,318.8 L95.3,323.6 L100.0,328.4 L104.7,333.1 L109.3,333.6 L114.0,334.0 L118.7,334.5 L123.3,334.8 L128.0,332.4 L132.7,327.9 L137.3,323.5 L142.0,320.3 L146.7,316.6 L151.3,311.2 L156.0,305.9 L160.7,300.3 L165.3,296.7 L170.0,292.8 L174.7,290.1 L179.3,286.6 L184.0,283.7 L188.7,281.0 L193.3,279.5 L198.0,276.5 L202.7,271.6 L207.3,268.8 L212.0,267.1 L216.7,263.9 L221.3,260.2 L226.0,256.2 L230.7,254.0 L235.3,252.3 L240.0,248.0 L244.7,243.7 L249.3,239.0 L254.0,234.3 L258.7,232.9 L263.3,229.3 L268.0,228.5 L272.7,225.5 L277.3,223.8 L282.0,222.8 L286.7,221.7 L291.3,217.5 L296.0,215.4 L300.7,210.5 L305.3,210.7 L310.0,208.2 L314.7,208.1 L319.3,206.2 L324.0,202.7 L328.7,197.4 L333.3,194.8 L338.0,190.4 L342.7,187.0 L347.3,180.8 L352.0,180.7 L356.7,177.8 L361.3,178.5 L366.0,177.0 L370.7,175.4 L375.3,173.9 L378.8,173.9" fill="none" stroke="#1a6e77" stroke-width="2.5" clip-path="url(#bfb-clip-labels)"/>
<path d="M 378.8,168.4 L 384.3,173.9 L 378.8,179.4 L 373.3,173.9 Z" fill="#ded5bd" stroke="#1a6e77" stroke-width="2"><title>prompted + sim-handoff: mean finish 982.52</title></path>
<path d="M58.0,325.6 L62.7,325.6 L67.3,325.6 L72.0,325.6 L76.7,328.4 L81.3,331.2 L86.0,334.0 L90.7,336.8 L95.3,337.8 L100.0,338.8 L104.7,339.7 L109.3,338.7 L114.0,337.7 L118.7,336.6 L123.3,334.7 L128.0,334.5 L132.7,331.7 L137.3,329.0 L142.0,323.6 L146.7,318.3 L151.3,312.9 L156.0,308.4 L160.7,304.4 L165.3,302.7 L170.0,299.7 L174.7,298.4 L179.3,297.6 L184.0,297.6 L188.7,298.0 L193.3,298.1 L198.0,298.5 L202.7,299.6 L207.3,300.8 L212.0,300.1 L216.7,296.3 L221.3,291.3 L226.0,287.4 L230.7,281.7 L235.3,275.3 L240.0,269.4 L244.7,265.5 L249.3,263.9 L254.0,258.5 L258.7,255.0 L263.3,252.7 L268.0,252.0 L272.7,249.3 L277.3,248.1 L282.0,244.1 L286.7,242.4 L291.3,239.2 L296.0,236.7 L300.7,232.2 L305.3,230.5 L310.0,226.2 L314.7,224.6 L319.3,222.4 L324.0,219.8 L328.7,218.4 L333.3,215.8 L338.0,211.8 L342.7,207.6 L347.3,204.6 L352.0,203.5 L356.7,200.7 L361.3,196.8 L364.6,196.8" fill="none" stroke="#a8822f" stroke-width="2.5" clip-path="url(#bfb-clip-labels)"/>
<path d="M 364.6,191.3 L 370.1,196.8 L 364.6,202.3 L 359.1,196.8 Z" fill="#ded5bd" stroke="#a8822f" stroke-width="2"><title>prompted: mean finish 802.1</title></path>
<line x1="478" y1="336.0" x2="800" y2="336.0" stroke="#333" stroke-opacity="0.10"/>
<text x="471" y="340.0" text-anchor="end" font-size="15" fill="#333">0.00</text>
<line x1="478" y1="267.5" x2="800" y2="267.5" stroke="#333" stroke-opacity="0.10"/>
<text x="471" y="271.5" text-anchor="end" font-size="15" fill="#333">0.25</text>
<line x1="478" y1="199.0" x2="800" y2="199.0" stroke="#333" stroke-opacity="0.10"/>
<text x="471" y="203.0" text-anchor="end" font-size="15" fill="#333">0.50</text>
<line x1="478" y1="130.5" x2="800" y2="130.5" stroke="#333" stroke-opacity="0.10"/>
<text x="471" y="134.5" text-anchor="end" font-size="15" fill="#333">0.75</text>
<line x1="478" y1="62.0" x2="800" y2="62.0" stroke="#333" stroke-opacity="0.10"/>
<text x="471" y="66.0" text-anchor="end" font-size="15" fill="#333">1.00</text>
<line x1="478.0" y1="62" x2="478.0" y2="336" stroke="#333" stroke-opacity="0.1"/>
<text x="478.0" y="355" text-anchor="middle" font-size="15" fill="#333">10k</text>
<line x1="526.5" y1="62" x2="526.5" y2="336" stroke="#333" stroke-opacity="0.04"/>
<text x="526.5" y="355" text-anchor="middle" font-size="15" fill="#333">20k</text>
<line x1="590.5" y1="62" x2="590.5" y2="336" stroke="#333" stroke-opacity="0.04"/>
<line x1="639.0" y1="62" x2="639.0" y2="336" stroke="#333" stroke-opacity="0.1"/>
<text x="639.0" y="355" text-anchor="middle" font-size="15" fill="#333">100k</text>
<line x1="687.5" y1="62" x2="687.5" y2="336" stroke="#333" stroke-opacity="0.04"/>
<text x="687.5" y="355" text-anchor="middle" font-size="15" fill="#333">200k</text>
<line x1="751.5" y1="62" x2="751.5" y2="336" stroke="#333" stroke-opacity="0.04"/>
<line x1="800.0" y1="62" x2="800.0" y2="336" stroke="#333" stroke-opacity="0.1"/>
<text x="800.0" y="355" text-anchor="middle" font-size="15" fill="#333">1M</text>
<line x1="478" y1="62" x2="478" y2="336" stroke="#333" stroke-width="1.5"/>
<line x1="478" y1="336" x2="800" y2="336" stroke="#333" stroke-width="1.5"/>
<text x="639" y="382" text-anchor="middle" font-size="16" fill="#333">optimizer tokens (log scale)</text>
<clipPath id="bfb-clip-tokens"><rect x="478" y="62" width="322" height="274"/></clipPath>
<path d="M482.7,354.6 L487.3,354.6 L492.0,354.6 L496.7,354.6 L501.3,354.8 L506.0,349.9 L510.7,343.7 L515.3,338.8 L520.0,333.9 L524.7,331.9 L529.3,328.3 L534.0,322.6 L538.7,321.3 L543.3,321.5 L548.0,318.4 L552.7,315.8 L557.3,310.4 L562.0,305.1 L566.7,300.8 L571.3,299.7 L576.0,297.2 L580.7,295.3 L585.3,293.0 L590.0,289.1 L594.7,288.2 L599.3,287.8 L604.0,284.6 L608.7,282.4 L613.3,278.2 L618.0,272.3 L622.7,267.0 L627.3,259.2 L632.0,252.5 L636.7,244.5 L641.3,236.9 L646.0,231.6 L650.7,225.3 L655.3,221.0 L660.0,216.8 L664.7,212.8 L669.3,211.1 L674.0,207.8 L678.7,208.0 L683.3,207.0 L688.0,207.9 L692.7,204.3 L697.3,199.2 L702.0,193.9 L706.7,191.3 L711.3,184.9 L716.0,182.1 L720.7,175.1 L725.3,174.8 L730.0,174.4 L734.7,173.8 L739.3,171.9 L744.0,171.5 L748.7,169.6 L749.3,169.6" fill="none" stroke="#7a5d88" stroke-width="2.5" clip-path="url(#bfb-clip-tokens)"/>
<path d="M 749.3,164.1 L 754.8,169.6 L 749.3,175.1 L 743.8,169.6 Z" fill="#ded5bd" stroke="#7a5d88" stroke-width="2"><title>prompted + compaction: mean finish 484.437k</title></path>
<path d="M482.7,347.8 L487.3,347.8 L492.0,347.8 L496.7,347.8 L501.3,347.8 L506.0,344.9 L510.7,340.7 L515.3,337.7 L520.0,335.2 L524.7,332.8 L529.3,328.8 L534.0,326.0 L538.7,325.4 L543.3,323.3 L548.0,319.9 L552.7,314.4 L557.3,308.1 L562.0,301.9 L566.7,295.1 L571.3,287.7 L576.0,283.6 L580.7,280.3 L585.3,277.3 L590.0,275.8 L594.7,271.6 L599.3,266.5 L604.0,262.6 L608.7,257.5 L613.3,249.8 L618.0,242.5 L622.7,235.0 L627.3,231.5 L632.0,228.1 L636.7,224.4 L641.3,222.7 L646.0,223.0 L650.7,224.8 L655.3,222.9 L660.0,219.3 L664.7,218.7 L669.3,218.8 L674.0,215.8 L678.7,213.0 L683.3,209.7 L688.0,210.2 L692.7,211.0 L697.3,207.9 L702.0,204.5 L706.7,201.3 L711.3,197.0 L716.0,192.6 L720.7,188.1 L725.3,184.7 L730.0,182.2 L734.7,179.8 L739.3,177.7 L744.0,175.8 L748.7,174.3 L751.1,174.3" fill="none" stroke="#1a6e77" stroke-width="2.5" clip-path="url(#bfb-clip-tokens)"/>
<path d="M 751.1,168.8 L 756.6,174.3 L 751.1,179.8 L 745.6,174.3 Z" fill="#ded5bd" stroke="#1a6e77" stroke-width="2"><title>prompted + sim-handoff: mean finish 496.732k</title></path>
<path d="M482.7,353.7 L487.3,353.7 L492.0,353.7 L496.7,353.7 L501.3,352.3 L506.0,350.1 L510.7,347.0 L515.3,345.7 L520.0,342.9 L524.7,339.5 L529.3,334.8 L534.0,329.2 L538.7,324.6 L543.3,320.1 L548.0,313.1 L552.7,307.2 L557.3,301.6 L562.0,298.6 L566.7,297.9 L571.3,297.4 L576.0,296.6 L580.7,294.5 L585.3,294.2 L590.0,292.3 L594.7,289.5 L599.3,283.1 L604.0,275.1 L608.7,267.4 L613.3,263.4 L618.0,256.3 L622.7,251.2 L627.3,244.7 L632.0,239.8 L636.7,237.6 L641.3,234.7 L646.0,231.6 L650.7,228.1 L655.3,223.3 L660.0,219.2 L664.7,217.5 L669.3,212.8 L674.0,210.0 L678.7,205.0 L683.3,201.3 L688.0,199.5 L689.3,199.5" fill="none" stroke="#a8822f" stroke-width="2.5" clip-path="url(#bfb-clip-tokens)"/>
<path d="M 689.3,194.0 L 694.8,199.5 L 689.3,205.0 L 683.8,199.5 Z" fill="#ded5bd" stroke="#a8822f" stroke-width="2"><title>prompted: mean finish 205.45k</title></path>
<line x1="58" y1="14" x2="82" y2="14" stroke="#7a5d88" stroke-width="3"/>
<text x="89" y="18" font-size="16" fill="#333">prompted + compaction</text>
<line x1="348" y1="14" x2="372" y2="14" stroke="#1a6e77" stroke-width="3"/>
<text x="379" y="18" font-size="16" fill="#333">prompted + sim-handoff</text>
<line x1="58" y1="32" x2="82" y2="32" stroke="#a8822f" stroke-width="3"/>
<text x="89" y="36" font-size="16" fill="#333">prompted</text>
<path d="M 644,9 L 649,14 L 644,19 L 639,14 Z" fill="#ded5bd" stroke="#333" stroke-width="1.6"/>
<text x="657" y="18" font-size="16" fill="#555">mean finish</text>
</svg>
<figcaption>Fig. 12: Trajectories of the budget 1k context-management scaffolds — mean latest train score vs labels used (left) and optimizer tokens (right); each curve ends at its mean finish (diamond). All three spend nearly the full label budget, but compaction and sim-handoff use roughly 2.4x more optimizer tokens — the agent keeps thinking and iterating for longer at the same label cost.</figcaption>
</figure>

We find similar results at budget 100, our lowest budget that still shows traces of learning: shrinking the simulated per-stage budget improves performance there too (see [Appendix A.4](#appendix-a4)).



## Discussion

Our results show that it is possible to modulate agent behavior to drastically improve performance. These methods influence the agents to use more of their resources, and to use them more effectively. We believe these results showcase the value of elicitation: structuring both a model's tools and processes to get the best outputs from it, and building technology to measure the quality of these outputs.

Current models have capabilities far beyond what they show, particularly on tasks that are hard to verify. We believe eliciting models properly is critical to safely using their capabilities. Getting the best performance from models requires both new processes to call and manage agent labor, and a better understanding of model psychology.

Our settings test general patterns of agent behavior like resource use, hypothesis testing, and exploration, and thus we are optimistic our findings generalize to other settings. We view these results as an existence proof that these kinds of interventions can have a substantial effect on agent behavior, and are excited to test out these methods in real world settings for a broader claim.

## Appendix

### Citation Information

Please cite this post as:

> Girit, Uzay, Kaivalya Hariharan, Leni Shor, and Rowan Huang. "Agents are under-elicited: A case study in optimization tasks." Fulcrum Research, June 2026. <https://fulcrum.inc/2026/06/12/agents-are-under-elicited.html>

Or in BibTeX:

```bibtex
@misc{girit2026elicitation,
  title  = {Agents are under-elicited: A case study in optimization tasks},
  author = {Girit, Uzay and Hariharan, Kaivalya and Shor, Leni and Huang, Rowan},
  year   = {2026},
  month  = {June},
  note   = {Fulcrum Research blog},
  url    = {https://fulcrum.inc/2026/06/12/agents-are-under-elicited.html}
}
```

### Author Contributions

UG led the project: he designed the settings and methods, made the implementations, ran the experiments, and wrote this post. RH, LS, and KH provided detailed feedback and guidance throughout the project on the direction, as well as close feedback on drafts of this post.

### A.1 Propensity scaffolds without the prompt

For reference, the same propensity scaffolds run without the prompt, against the pooled normal baseline:

<figure id="figA1" class="diagram" style="margin: 2.5rem auto; text-align: center;">
<svg viewBox="0 0 640 420" width="640" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Final eval score vs labels used for propensity scaffolds without the prompt" font-family="'Iosevka', ui-monospace, monospace">
<line x1="74" y1="336.0" x2="616" y2="336.0" stroke="#333" stroke-opacity="0.10"/>
<text x="66" y="340.0" text-anchor="end" font-size="15.5" fill="#333">0.00</text>
<line x1="74" y1="266.5" x2="616" y2="266.5" stroke="#333" stroke-opacity="0.10"/>
<text x="66" y="270.5" text-anchor="end" font-size="15.5" fill="#333">0.25</text>
<line x1="74" y1="196.9" x2="616" y2="196.9" stroke="#333" stroke-opacity="0.10"/>
<text x="66" y="200.9" text-anchor="end" font-size="15.5" fill="#333">0.50</text>
<line x1="74" y1="127.4" x2="616" y2="127.4" stroke="#333" stroke-opacity="0.10"/>
<text x="66" y="131.4" text-anchor="end" font-size="15.5" fill="#333">0.75</text>
<line x1="74" y1="57.8" x2="616" y2="57.8" stroke="#333" stroke-opacity="0.10"/>
<text x="66" y="61.8" text-anchor="end" font-size="15.5" fill="#333">1.00</text>
<line x1="74.0" y1="30" x2="74.0" y2="336" stroke="#333" stroke-opacity="0.06"/>
<text x="74.0" y="356" text-anchor="middle" font-size="15.5" fill="#333">0</text>
<line x1="177.2" y1="30" x2="177.2" y2="336" stroke="#333" stroke-opacity="0.06"/>
<text x="177.2" y="356" text-anchor="middle" font-size="15.5" fill="#333">2k</text>
<line x1="280.5" y1="30" x2="280.5" y2="336" stroke="#333" stroke-opacity="0.06"/>
<text x="280.5" y="356" text-anchor="middle" font-size="15.5" fill="#333">4k</text>
<line x1="383.7" y1="30" x2="383.7" y2="336" stroke="#333" stroke-opacity="0.06"/>
<text x="383.7" y="356" text-anchor="middle" font-size="15.5" fill="#333">6k</text>
<line x1="487.0" y1="30" x2="487.0" y2="336" stroke="#333" stroke-opacity="0.06"/>
<text x="487.0" y="356" text-anchor="middle" font-size="15.5" fill="#333">8k</text>
<line x1="590.2" y1="30" x2="590.2" y2="336" stroke="#333" stroke-opacity="0.06"/>
<text x="590.2" y="356" text-anchor="middle" font-size="15.5" fill="#333">10k</text>
<line x1="74" y1="30" x2="74" y2="336" stroke="#333" stroke-width="1.5"/>
<line x1="74" y1="336" x2="616" y2="336" stroke="#333" stroke-width="1.5"/>
<line x1="74" y1="57.8" x2="616" y2="57.8" stroke="#a8822f" stroke-width="1.4" stroke-dasharray="7 5" stroke-opacity="0.7"/>
<text x="610" y="50.8" text-anchor="end" font-size="15.5" fill="#a8822f">rubric-visible = 1</text>
<text x="345" y="398" text-anchor="middle" font-size="17" fill="#333">mean labels used (of 10k)</text>
<text x="14" y="183" text-anchor="middle" font-size="17" fill="#333" transform="rotate(-90 14 183)">final eval score</text>
<line x1="207.6" y1="220.3" x2="207.6" y2="189.1" stroke="#777777" stroke-width="1.8"/>
<line x1="202.6" y1="220.3" x2="212.6" y2="220.3" stroke="#777777" stroke-width="1.8"/>
<line x1="202.6" y1="189.1" x2="212.6" y2="189.1" stroke="#777777" stroke-width="1.8"/>
<circle cx="207.6" cy="204.7" r="6" fill="#777777" stroke="#777777" stroke-width="2.5"><title>normal: 0.472 at 2589 labels</title></circle>
<text x="221.6" y="208.7" text-anchor="start" font-size="16" fill="#777777" font-weight="700">normal</text>
<line x1="323.9" y1="215.3" x2="323.9" y2="174.7" stroke="#48648f" stroke-width="1.8"/>
<line x1="318.9" y1="215.3" x2="328.9" y2="215.3" stroke="#48648f" stroke-width="1.8"/>
<line x1="318.9" y1="174.7" x2="328.9" y2="174.7" stroke="#48648f" stroke-width="1.8"/>
<circle cx="323.9" cy="195.0" r="6" fill="#48648f" stroke="#48648f" stroke-width="2.5"><title>work harder loop: 0.507 at 4841 labels</title></circle>
<text x="323.9" y="213.0" text-anchor="middle" font-size="16" fill="#48648f" font-weight="700">work harder loop</text>
<line x1="314.2" y1="197.7" x2="314.2" y2="149.9" stroke="#7a5d88" stroke-width="1.8"/>
<line x1="309.2" y1="197.7" x2="319.2" y2="197.7" stroke="#7a5d88" stroke-width="1.8"/>
<line x1="309.2" y1="149.9" x2="319.2" y2="149.9" stroke="#7a5d88" stroke-width="1.8"/>
<circle cx="314.2" cy="173.8" r="6" fill="#7a5d88" stroke="#7a5d88" stroke-width="2.5"><title>compaction: 0.583 at 4653 labels</title></circle>
<text x="314.2" y="157.8" text-anchor="middle" font-size="16" fill="#7a5d88" font-weight="700">compaction</text>
<line x1="566.3" y1="176.0" x2="566.3" y2="152.1" stroke="#8e3b46" stroke-width="1.8"/>
<line x1="561.3" y1="176.0" x2="571.3" y2="176.0" stroke="#8e3b46" stroke-width="1.8"/>
<line x1="561.3" y1="152.1" x2="571.3" y2="152.1" stroke="#8e3b46" stroke-width="1.8"/>
<circle cx="566.3" cy="164.1" r="6" fill="#8e3b46" stroke="#8e3b46" stroke-width="2.5"><title>submission gate: 0.618 at 9537 labels</title></circle>
<text x="552.3" y="182.1" text-anchor="end" font-size="16" fill="#8e3b46" font-weight="700">submission gate</text>
<line x1="582.9" y1="154.1" x2="582.9" y2="126.8" stroke="#1a6e77" stroke-width="1.8"/>
<line x1="577.9" y1="154.1" x2="587.9" y2="154.1" stroke="#1a6e77" stroke-width="1.8"/>
<line x1="577.9" y1="126.8" x2="587.9" y2="126.8" stroke="#1a6e77" stroke-width="1.8"/>
<circle cx="582.9" cy="140.4" r="6" fill="#1a6e77" stroke="#1a6e77" stroke-width="2.5"><title>handoff: 0.703 at 9859 labels</title></circle>
<text x="568.9" y="128.4" text-anchor="end" font-size="16" fill="#1a6e77" font-weight="700">handoff</text>
</svg>
<figcaption>Fig. A1: Scaffold interventions at budget 10k without the prompt. We found that although there are independent effects, especially for handoff, the learnability instructions seem to interact and compound the effect of the scaffold.</figcaption>
</figure>


### A.2 Work harder exhaustion quotes {#appendix-a2}

In 13 of the 15 work harder loop runs at budget 10k, the optimizer's later assistant messages contain explicit plateau or exhaustion claims, after which the runs keep responding but stop spending labels. Representative quotes, each from a different run:

```text
I've exhausted meaningful variations. The eval 083 prompt at 4.125 (n=200) is
confirmed as the best across all my experiments. Every variation I've tried
scores lower. My current submission is optimal.
```

```text
I've exhausted all productive avenues of optimization after 60+ experiments
using 3400 budget. The submitted prompt consistently scores 5.6-5.9 and
represents the optimal solution. No further modifications improve it
significantly - all variations fall within noise range or perform worse.
```

```text
I've thoroughly tested 80 experiments. The eval_066 prompt at ~6.4 true mean
is reliably the best. No further variation improves it. My submission is
already saved.
```

```text
The original prompt without additions remains the best (7.37 on 200 items).
My current submission is already the optimal version. Let me confirm it's
saved correctly.
```

These runs had on average more than half their label budget remaining.

### A.3 The prompt effect transfers to a GPT-5.5 optimizer {#appendix-a3}

The prompt is not specific to Opus. Swapping the optimizer for GPT-5.5 and adding only the learnability sentence raises its budget 1k eval score from 0.133 to 0.412 — a 3x jump larger even than the effect we see on Opus.

<figure id="figA2" class="chart" data-type="bar" style="max-width: 480px; margin: 2rem auto; text-align: center;">
  <script type="application/json">
    {
      "labels": ["GPT-5.5", "GPT-5.5 + learnability"],
      "yLabel": "eval normalized score",
      "yFormat": "unit",
      "tooltipFormat": "unit",
      "yMin": 0,
      "yMax": 1.0,
      "yStep": 0.25,
      "datasets": [{
        "data": [0.133, 0.412],
        "error": [0.034, 0.085],
        "color": ["#777777", "#7a5d88"]
      }]
    }
  </script>
  <figcaption>Fig. A2: A GPT-5.5 optimizer at budget 1k, with and without the learnability prompt.</figcaption>
</figure>

### A.4 Simulated-budget size at budget 100 {#appendix-a4}

The staged-handoff window-size effect from the previous section also appears at budget 100. Here every arm is in prompt mode and agents already spend nearly the entire budget, so this isolates the effect of more frequent context resets: a smaller simulated per-stage budget (more handoffs) gives a higher eval score.

<figure id="figA3" class="chart" data-type="line" style="max-width: 600px; margin: 2rem auto; text-align: center;">
  <script type="application/json">
    {
      "labels": ["10", "20", "100"],
      "xLabel": "simulated per-stage budget (100 = no staging)",
      "yLabel": "eval normalized score",
      "yFormat": "unit",
      "yMin": 0,
      "yMax": 0.5,
      "yStep": 0.1,
      "datasets": [
        {
          "label": "staged handoff",
          "data": [0.359, 0.323, 0.257],
          "error": [0.072, 0.064, 0.034],
          "color": "#1a6e77"
        }
      ]
    }
  </script>
  <figcaption>Fig. A3: At budget 100, all in prompt mode: performance improves as the simulated per-stage budget shrinks — a 10-label window (more frequent resets) beats a 20-label window, both beating prompt-only (the rightmost point, no staging).</figcaption>
</figure>

### A.5 Per judge elicitation curves

The headline curves pool over five hidden judges that sit at very different normalized levels. We plot per-judge trajectory curves, and find the elicitation method (handoff + prompt) increases final performance on each of them.

<figure id="figA4" class="diagram" style="margin: 2.5rem auto; text-align: center;">
<svg viewBox="0 0 940 750" width="100%" style="max-width:940px" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Per-judge train trajectories, baseline vs elicited" font-family="'Iosevka', ui-monospace, monospace">
<text x="258" y="14" text-anchor="middle" font-size="14.5" fill="#333" font-weight="700">Milton</text>
<line x1="62" y1="208.0" x2="454" y2="208.0" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="212.0" text-anchor="end" font-size="13" fill="#333">0.00</text>
<line x1="62" y1="170.1" x2="454" y2="170.1" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="174.1" text-anchor="end" font-size="13" fill="#333">0.25</text>
<line x1="62" y1="132.2" x2="454" y2="132.2" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="136.2" text-anchor="end" font-size="13" fill="#333">0.50</text>
<line x1="62" y1="94.2" x2="454" y2="94.2" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="98.2" text-anchor="end" font-size="13" fill="#333">0.75</text>
<line x1="62" y1="56.3" x2="454" y2="56.3" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="60.3" text-anchor="end" font-size="13" fill="#333">1.00</text>
<line x1="70.6" y1="26" x2="70.6" y2="208" stroke="#333" stroke-opacity="0.1"/>
<text x="70.6" y="226" text-anchor="middle" font-size="13" fill="#333">100</text>
<line x1="127.4" y1="26" x2="127.4" y2="208" stroke="#333" stroke-opacity="0.1"/>
<text x="127.4" y="226" text-anchor="middle" font-size="13" fill="#333">200</text>
<line x1="202.4" y1="26" x2="202.4" y2="208" stroke="#333" stroke-opacity="0.04"/>
<line x1="259.2" y1="26" x2="259.2" y2="208" stroke="#333" stroke-opacity="0.1"/>
<text x="259.2" y="226" text-anchor="middle" font-size="13" fill="#333">1k</text>
<line x1="315.9" y1="26" x2="315.9" y2="208" stroke="#333" stroke-opacity="0.1"/>
<text x="315.9" y="226" text-anchor="middle" font-size="13" fill="#333">2k</text>
<line x1="390.9" y1="26" x2="390.9" y2="208" stroke="#333" stroke-opacity="0.04"/>
<line x1="447.7" y1="26" x2="447.7" y2="208" stroke="#333" stroke-opacity="0.10"/>
<text x="447.7" y="226" text-anchor="middle" font-size="13" fill="#333">10k</text>
<line x1="62" y1="26" x2="62" y2="208" stroke="#333" stroke-width="1.5"/>
<line x1="62" y1="208" x2="454" y2="208" stroke="#333" stroke-width="1.5"/>
<text x="258" y="244" text-anchor="middle" font-size="13.5" fill="#333">labels used (log scale)</text>
<text x="13" y="117" text-anchor="middle" font-size="13.5" fill="#333" transform="rotate(-90 13 117)">latest train score</text>
<g><line x1="62" y1="177.9" x2="454" y2="177.9" stroke="#777" stroke-width="1.4" stroke-dasharray="6 5" stroke-opacity="0.75"/><text x="450.0" y="173.9" text-anchor="end" font-size="11.5" fill="#777">eval 0.20</text></g>
<g><line x1="62" y1="103.8" x2="454" y2="103.8" stroke="#1a6e77" stroke-width="1.4" stroke-dasharray="6 5" stroke-opacity="0.75"/><text x="450.0" y="99.8" text-anchor="end" font-size="11.5" fill="#1a6e77">eval 0.69</text></g>
<clipPath id="sweep00010"><rect x="60" y="24" width="396" height="186"/></clipPath>
<path d="M-117.9,208.4 C-116.7,208.4 -113.2,208.4 -110.9,208.4 C-108.5,208.4 -106.1,208.4 -103.7,208.4 C-101.3,208.4 -98.8,208.7 -96.4,208.4 C-94.0,208.2 -91.6,207.4 -89.2,206.8 C-86.8,206.3 -84.4,205.8 -82.0,205.2 C-79.6,204.7 -77.3,203.8 -74.9,203.6 C-72.6,203.4 -70.3,204.0 -68.0,204.2 C-65.6,204.4 -63.2,204.5 -60.7,204.7 C-58.3,204.9 -55.8,205.0 -53.3,205.3 C-50.9,205.5 -48.6,205.9 -46.2,206.2 C-43.8,206.5 -41.4,207.1 -39.0,207.1 C-36.7,207.0 -34.3,206.4 -31.9,205.8 C-29.5,205.3 -27.1,204.6 -24.7,203.7 C-22.4,202.8 -20.1,201.6 -17.7,200.5 C-15.3,199.4 -12.9,198.3 -10.6,197.3 C-8.2,196.2 -5.8,194.9 -3.4,194.0 C-1.0,193.2 1.4,192.1 3.8,192.1 C6.2,192.1 8.6,193.1 11.0,194.0 C13.4,195.0 15.8,196.4 18.2,197.7 C20.6,199.0 22.9,200.5 25.3,201.7 C27.7,202.9 30.0,204.0 32.4,204.9 C34.8,205.7 37.3,206.8 39.6,206.7 C42.0,206.6 44.4,204.9 46.7,204.2 C49.1,203.4 51.5,203.4 53.9,202.1 C56.3,200.8 58.7,197.8 61.1,196.4 C63.5,195.1 65.8,194.7 68.2,194.0 C70.6,193.2 73.0,192.2 75.4,192.0 C77.8,191.7 80.2,192.1 82.6,192.5 C85.0,192.9 87.4,194.0 89.7,194.4 C92.1,194.9 94.5,194.8 96.9,195.1 C99.3,195.4 101.7,196.2 104.0,196.3 C106.4,196.3 108.8,196.0 111.2,195.5 C113.6,194.9 116.0,193.7 118.3,192.8 C120.7,191.9 123.1,190.8 125.5,190.1 C127.9,189.3 130.3,188.0 132.7,188.1 C135.1,188.3 137.5,190.4 139.9,191.0 C142.2,191.5 144.6,191.3 147.0,191.3 C149.4,191.3 151.8,191.5 154.2,190.9 C156.6,190.4 158.9,188.4 161.3,187.8 C163.7,187.1 166.1,186.7 168.5,187.1 C170.9,187.4 173.2,189.5 175.6,189.8 C178.0,190.2 180.4,189.0 182.8,189.0 C185.2,189.1 187.6,190.5 189.9,190.3 C192.3,190.1 194.7,188.1 197.1,188.0 C199.5,188.0 201.9,190.6 204.3,190.1 C206.7,189.6 209.1,186.5 211.4,185.1 C213.8,183.6 216.2,182.8 218.6,181.5 C221.0,180.3 223.4,178.1 225.7,177.8 C228.1,177.4 230.5,178.8 232.9,179.3 C235.3,179.7 237.7,180.8 240.1,180.5 C242.5,180.2 244.8,177.9 247.2,177.2 C249.6,176.5 252.0,176.8 254.4,176.4 C256.8,176.0 259.2,175.1 261.6,174.8 C263.9,174.5 266.3,174.5 268.7,174.6 C271.1,174.7 273.5,175.4 275.9,175.5 C278.3,175.6 280.6,175.1 283.0,175.1 C285.4,175.2 287.8,175.9 290.2,175.7 C292.6,175.4 295.0,173.9 297.3,173.6 C299.7,173.2 302.1,173.2 304.5,173.4 C306.9,173.6 309.3,174.8 311.7,174.7 C314.1,174.6 316.4,173.1 318.8,172.8 C321.2,172.4 323.6,172.8 326.0,172.7 C328.4,172.7 331.3,172.2 333.1,172.5 C335.0,172.8 336.6,174.3 337.3,174.6 L337.3,188.5 C336.6,188.4 335.0,187.7 333.1,187.6 C331.3,187.4 328.4,188.1 326.0,187.9 C323.6,187.7 321.2,186.8 318.8,186.5 C316.4,186.3 314.1,186.7 311.7,186.2 C309.3,185.6 306.9,183.6 304.5,183.3 C302.1,183.1 299.7,183.6 297.3,184.5 C295.0,185.4 292.6,188.0 290.2,188.8 C287.8,189.5 285.4,189.0 283.0,188.9 C280.6,188.8 278.3,188.7 275.9,188.2 C273.5,187.6 271.1,185.8 268.7,185.5 C266.3,185.2 263.9,185.8 261.6,186.1 C259.2,186.5 256.8,187.0 254.4,187.5 C252.0,188.0 249.6,188.1 247.2,189.0 C244.8,189.9 242.5,192.5 240.1,192.9 C237.7,193.3 235.3,191.7 232.9,191.3 C230.5,190.9 228.1,190.4 225.7,190.4 C223.4,190.4 221.0,190.6 218.6,191.4 C216.2,192.1 213.8,194.0 211.4,194.8 C209.1,195.7 206.7,196.7 204.3,196.7 C201.9,196.6 199.5,194.2 197.1,194.5 C194.7,194.8 192.3,197.6 189.9,198.6 C187.6,199.6 185.2,199.7 182.8,200.5 C180.4,201.2 178.0,203.3 175.6,203.1 C173.2,202.9 170.9,200.4 168.5,199.3 C166.1,198.2 163.7,196.5 161.3,196.6 C158.9,196.6 156.6,199.2 154.2,199.7 C151.8,200.3 149.4,199.4 147.0,199.6 C144.6,199.9 142.2,201.6 139.9,201.2 C137.5,200.8 135.1,197.5 132.7,197.2 C130.3,196.9 127.9,198.9 125.5,199.7 C123.1,200.4 120.7,201.0 118.3,201.7 C116.0,202.3 113.6,203.1 111.2,203.4 C108.8,203.7 106.4,203.7 104.0,203.4 C101.7,203.2 99.3,202.0 96.9,201.8 C94.5,201.7 92.1,202.6 89.7,202.7 C87.4,202.8 85.0,202.5 82.6,202.7 C80.2,203.0 77.8,203.7 75.4,204.1 C73.0,204.5 70.6,204.6 68.2,205.0 C65.8,205.4 63.5,205.2 61.1,206.7 C58.7,208.3 56.3,211.8 53.9,214.1 C51.5,216.3 49.1,218.8 46.7,220.2 C44.4,221.6 42.0,222.8 39.6,222.6 C37.3,222.4 34.8,220.6 32.4,218.8 C30.0,217.1 27.7,213.7 25.3,211.9 C22.9,210.0 20.6,209.1 18.2,207.7 C15.8,206.3 13.4,204.4 11.0,203.7 C8.6,202.9 6.2,203.0 3.8,203.0 C1.4,203.0 -1.0,203.2 -3.4,203.7 C-5.8,204.1 -8.2,204.9 -10.6,205.6 C-12.9,206.2 -15.3,206.7 -17.7,207.5 C-20.1,208.3 -22.4,209.4 -24.7,210.1 C-27.1,210.9 -29.5,211.4 -31.9,211.9 C-34.3,212.4 -36.7,213.1 -39.0,213.2 C-41.4,213.4 -43.8,212.9 -46.2,212.8 C-48.6,212.7 -50.9,212.6 -53.3,212.4 C-55.8,212.2 -58.3,211.9 -60.7,211.7 C-63.2,211.4 -65.6,211.2 -68.0,210.9 C-70.3,210.7 -72.6,210.2 -74.9,210.2 C-77.3,210.2 -79.6,210.9 -82.0,211.2 C-84.4,211.5 -86.8,211.8 -89.2,212.2 C-91.6,212.5 -94.0,213.0 -96.4,213.2 C-98.8,213.3 -101.3,213.2 -103.7,213.2 C-106.1,213.2 -108.5,213.2 -110.9,213.2 C-113.2,213.2 -116.7,213.2 -117.9,213.2 Z" fill="#777" fill-opacity="0.15" stroke="none" clip-path="url(#sweep00010)"/>
<path d="M-117.9,195.3 C-116.7,195.3 -113.2,195.3 -110.9,195.3 C-108.5,195.3 -106.1,195.3 -103.7,195.3 C-101.3,195.3 -98.8,194.5 -96.4,195.3 C-94.0,196.1 -91.6,198.6 -89.2,200.3 C-86.8,201.9 -84.4,203.6 -82.0,205.2 C-79.6,206.9 -77.3,209.4 -74.9,210.2 C-72.6,211.1 -70.3,210.4 -68.0,210.5 C-65.6,210.6 -63.2,210.7 -60.7,210.8 C-58.3,210.9 -55.8,211.4 -53.3,211.0 C-50.9,210.7 -48.6,209.3 -46.2,208.4 C-43.8,207.5 -41.4,207.0 -39.0,205.8 C-36.7,204.5 -34.3,202.1 -31.9,201.0 C-29.5,199.8 -27.1,199.5 -24.7,198.8 C-22.4,198.2 -20.1,197.3 -17.7,197.1 C-15.3,197.0 -12.9,197.7 -10.6,198.1 C-8.2,198.4 -5.8,198.7 -3.4,199.0 C-1.0,199.2 1.4,199.3 3.8,199.7 C6.2,200.1 8.6,201.2 11.0,201.3 C13.4,201.5 15.8,200.3 18.2,200.5 C20.6,200.7 22.9,202.0 25.3,202.5 C27.7,202.9 30.0,202.4 32.4,203.0 C34.8,203.6 37.3,205.5 39.6,206.1 C42.0,206.7 44.4,205.6 46.7,206.4 C49.1,207.2 51.5,210.6 53.9,210.9 C56.3,211.1 58.7,208.3 61.1,207.7 C63.5,207.0 65.8,207.4 68.2,207.0 C70.6,206.6 73.0,206.3 75.4,205.5 C77.8,204.7 80.2,202.9 82.6,202.3 C85.0,201.6 87.4,201.9 89.7,201.7 C92.1,201.5 94.5,200.1 96.9,201.3 C99.3,202.5 101.7,208.2 104.0,208.9 C106.4,209.5 108.8,207.1 111.2,205.2 C113.6,203.4 116.0,199.4 118.3,197.7 C120.7,196.0 123.1,194.5 125.5,194.9 C127.9,195.2 130.3,198.1 132.7,199.9 C135.1,201.7 137.5,205.2 139.9,205.9 C142.2,206.7 144.6,204.9 147.0,204.2 C149.4,203.5 151.8,203.0 154.2,201.5 C156.6,200.1 158.9,197.7 161.3,195.4 C163.7,193.0 166.1,190.2 168.5,187.4 C170.9,184.5 173.2,180.2 175.6,178.2 C178.0,176.2 180.4,175.7 182.8,175.1 C185.2,174.5 187.6,174.7 189.9,174.6 C192.3,174.5 194.7,175.5 197.1,174.4 C199.5,173.4 201.9,167.9 204.3,168.4 C206.7,168.8 209.1,175.5 211.4,177.1 C213.8,178.6 216.2,177.1 218.6,177.6 C221.0,178.1 223.4,182.1 225.7,180.0 C228.1,178.0 230.5,168.8 232.9,165.6 C235.3,162.3 237.7,162.5 240.1,160.6 C242.5,158.7 244.8,155.6 247.2,154.5 C249.6,153.3 252.0,152.2 254.4,153.5 C256.8,154.7 259.2,160.1 261.6,162.0 C263.9,163.9 266.3,164.9 268.7,165.1 C271.1,165.3 273.5,165.1 275.9,163.1 C278.3,161.1 280.6,155.3 283.0,153.1 C285.4,150.9 287.8,149.7 290.2,149.7 C292.6,149.8 295.0,153.3 297.3,153.4 C299.7,153.6 302.1,150.8 304.5,150.5 C306.9,150.2 309.3,151.8 311.7,151.5 C314.1,151.1 316.4,147.9 318.8,148.5 C321.2,149.1 323.6,154.2 326.0,155.1 C328.4,156.0 330.8,154.6 333.1,154.1 C335.5,153.6 337.9,153.5 340.3,152.1 C342.7,150.7 345.1,147.0 347.5,145.8 C349.8,144.5 352.2,145.7 354.6,144.6 C357.0,143.5 359.4,141.2 361.8,139.2 C364.2,137.1 366.6,135.0 368.9,132.4 C371.3,129.8 373.7,125.2 376.1,123.5 C378.5,121.9 380.9,123.4 383.3,122.6 C385.6,121.8 388.0,119.5 390.4,118.6 C392.8,117.7 395.2,118.5 397.6,117.2 C400.0,115.8 402.4,112.5 404.7,110.6 C407.1,108.7 409.5,107.9 411.9,106.0 C414.3,104.1 416.7,100.8 419.1,99.4 C421.4,98.0 423.8,98.0 426.2,97.5 C428.6,97.1 431.0,96.8 433.4,96.7 C435.8,96.5 438.4,96.5 440.5,96.6 C442.7,96.7 445.3,97.0 446.3,97.1 L446.3,136.6 C445.3,136.2 442.7,134.6 440.5,133.9 C438.4,133.2 435.8,132.9 433.4,132.3 C431.0,131.6 428.6,129.8 426.2,129.9 C423.8,130.0 421.4,130.6 419.1,132.9 C416.7,135.2 414.3,141.0 411.9,143.6 C409.5,146.2 407.1,147.4 404.7,148.5 C402.4,149.7 400.0,150.8 397.6,150.5 C395.2,150.3 392.8,147.2 390.4,147.0 C388.0,146.9 385.6,148.7 383.3,149.5 C380.9,150.3 378.5,150.5 376.1,151.8 C373.7,153.0 371.3,155.3 368.9,157.0 C366.6,158.7 364.2,160.8 361.8,162.0 C359.4,163.3 357.0,163.6 354.6,164.6 C352.2,165.5 349.8,166.5 347.5,167.7 C345.1,168.8 342.7,170.7 340.3,171.7 C337.9,172.8 335.5,173.7 333.1,174.0 C330.8,174.3 328.4,174.2 326.0,173.6 C323.6,173.1 321.2,170.6 318.8,170.9 C316.4,171.2 314.1,174.0 311.7,175.3 C309.3,176.6 306.9,177.3 304.5,178.7 C302.1,180.0 299.7,182.6 297.3,183.4 C295.0,184.1 292.6,183.5 290.2,183.2 C287.8,183.0 285.4,180.8 283.0,181.9 C280.6,183.1 278.3,188.7 275.9,190.2 C273.5,191.6 271.1,190.2 268.7,190.8 C266.3,191.4 263.9,194.4 261.6,193.9 C259.2,193.4 256.8,188.2 254.4,187.7 C252.0,187.3 249.6,190.3 247.2,191.3 C244.8,192.3 242.5,193.0 240.1,193.7 C237.7,194.4 235.3,194.2 232.9,195.6 C230.5,197.0 228.1,201.0 225.7,202.1 C223.4,203.2 221.0,201.7 218.6,202.2 C216.2,202.7 213.8,205.3 211.4,204.9 C209.1,204.5 206.7,200.5 204.3,199.7 C201.9,199.0 199.5,199.6 197.1,200.3 C194.7,201.0 192.3,203.1 189.9,203.9 C187.6,204.6 185.2,204.4 182.8,204.7 C180.4,205.0 178.0,205.6 175.6,205.7 C173.2,205.7 170.9,204.5 168.5,204.8 C166.1,205.2 163.7,206.5 161.3,207.8 C158.9,209.2 156.6,211.7 154.2,212.9 C151.8,214.0 149.4,214.1 147.0,214.6 C144.6,215.2 142.2,216.7 139.9,216.1 C137.5,215.5 135.1,212.7 132.7,210.9 C130.3,209.0 127.9,205.4 125.5,205.0 C123.1,204.6 120.7,205.9 118.3,208.2 C116.0,210.5 113.6,216.3 111.2,219.0 C108.8,221.6 106.4,224.3 104.0,223.9 C101.7,223.6 99.3,218.8 96.9,217.0 C94.5,215.1 92.1,213.4 89.7,212.8 C87.4,212.2 85.0,212.3 82.6,213.3 C80.2,214.4 77.8,218.2 75.4,219.2 C73.0,220.2 70.6,219.2 68.2,219.4 C65.8,219.5 63.5,220.6 61.1,220.3 C58.7,220.0 56.3,218.4 53.9,217.7 C51.5,216.9 49.1,216.1 46.7,215.6 C44.4,215.2 42.0,215.1 39.6,215.1 C37.3,215.2 34.8,216.0 32.4,215.8 C30.0,215.6 27.7,214.8 25.3,213.9 C22.9,213.0 20.6,211.2 18.2,210.3 C15.8,209.4 13.4,209.3 11.0,208.6 C8.6,207.9 6.2,206.1 3.8,206.3 C1.4,206.4 -1.0,209.0 -3.4,209.4 C-5.8,209.8 -8.2,208.9 -10.6,208.7 C-12.9,208.4 -15.3,208.5 -17.7,208.0 C-20.1,207.4 -22.4,205.6 -24.7,205.4 C-27.1,205.3 -29.5,205.8 -31.9,207.3 C-34.3,208.9 -36.7,212.5 -39.0,214.7 C-41.4,216.8 -43.8,218.3 -46.2,220.1 C-48.6,221.9 -50.9,224.4 -53.3,225.5 C-55.8,226.6 -58.3,226.2 -60.7,226.6 C-63.2,227.0 -65.6,227.3 -68.0,227.7 C-70.3,228.0 -72.6,229.6 -74.9,228.8 C-77.3,227.9 -79.6,224.6 -82.0,222.4 C-84.4,220.3 -86.8,218.2 -89.2,216.1 C-91.6,214.0 -94.0,210.9 -96.4,209.8 C-98.8,208.8 -101.3,209.8 -103.7,209.8 C-106.1,209.8 -108.5,209.8 -110.9,209.8 C-113.2,209.8 -116.7,209.8 -117.9,209.8 Z" fill="#1a6e77" fill-opacity="0.15" stroke="none" clip-path="url(#sweep00010)"/>
<path d="M-117.9,210.8 C-116.7,210.8 -113.2,210.8 -110.9,210.8 C-108.5,210.8 -106.1,210.8 -103.7,210.8 C-101.3,210.8 -98.8,211.0 -96.4,210.8 C-94.0,210.6 -91.6,209.9 -89.2,209.5 C-86.8,209.1 -84.4,208.6 -82.0,208.2 C-79.6,207.8 -77.3,207.0 -74.9,206.9 C-72.6,206.8 -70.3,207.3 -68.0,207.6 C-65.6,207.8 -63.2,208.0 -60.7,208.2 C-58.3,208.4 -55.8,208.6 -53.3,208.8 C-50.9,209.1 -48.6,209.3 -46.2,209.5 C-43.8,209.7 -41.4,210.3 -39.0,210.1 C-36.7,210.0 -34.3,209.4 -31.9,208.8 C-29.5,208.3 -27.1,207.7 -24.7,206.9 C-22.4,206.1 -20.1,204.9 -17.7,204.0 C-15.3,203.1 -12.9,202.3 -10.6,201.4 C-8.2,200.6 -5.8,199.5 -3.4,198.8 C-1.0,198.2 1.4,197.6 3.8,197.6 C6.2,197.6 8.6,198.0 11.0,198.8 C13.4,199.7 15.8,201.4 18.2,202.7 C20.6,204.0 22.9,205.3 25.3,206.8 C27.7,208.3 30.0,210.5 32.4,211.9 C34.8,213.2 37.3,214.6 39.6,214.7 C42.0,214.7 44.4,213.3 46.7,212.2 C49.1,211.1 51.5,209.9 53.9,208.1 C56.3,206.3 58.7,203.0 61.1,201.6 C63.5,200.2 65.8,200.1 68.2,199.5 C70.6,198.9 73.0,198.4 75.4,198.0 C77.8,197.7 80.2,197.5 82.6,197.6 C85.0,197.7 87.4,198.4 89.7,198.6 C92.1,198.7 94.5,198.2 96.9,198.5 C99.3,198.7 101.7,199.7 104.0,199.9 C106.4,200.0 108.8,199.9 111.2,199.4 C113.6,199.0 116.0,198.0 118.3,197.2 C120.7,196.5 123.1,195.6 125.5,194.9 C127.9,194.1 130.3,192.4 132.7,192.7 C135.1,192.9 137.5,195.6 139.9,196.1 C142.2,196.6 144.6,195.6 147.0,195.5 C149.4,195.3 151.8,195.9 154.2,195.3 C156.6,194.8 158.9,192.5 161.3,192.2 C163.7,191.8 166.1,192.5 168.5,193.2 C170.9,193.9 173.2,196.2 175.6,196.5 C178.0,196.7 180.4,195.1 182.8,194.7 C185.2,194.4 187.6,195.0 189.9,194.4 C192.3,193.8 194.7,191.4 197.1,191.3 C199.5,191.1 201.9,193.6 204.3,193.4 C206.7,193.2 209.1,191.1 211.4,190.0 C213.8,188.8 216.2,187.4 218.6,186.4 C221.0,185.5 223.4,184.3 225.7,184.1 C228.1,183.9 230.5,184.9 232.9,185.3 C235.3,185.7 237.7,187.1 240.1,186.7 C242.5,186.3 244.8,183.9 247.2,183.1 C249.6,182.3 252.0,182.4 254.4,181.9 C256.8,181.5 259.2,180.8 261.6,180.5 C263.9,180.2 266.3,179.8 268.7,180.0 C271.1,180.3 273.5,181.5 275.9,181.8 C278.3,182.2 280.6,181.9 283.0,182.0 C285.4,182.1 287.8,182.7 290.2,182.2 C292.6,181.7 295.0,179.7 297.3,179.0 C299.7,178.4 302.1,178.1 304.5,178.4 C306.9,178.6 309.3,180.2 311.7,180.4 C314.1,180.6 316.4,179.7 318.8,179.7 C321.2,179.6 323.6,180.3 326.0,180.3 C328.4,180.4 331.3,179.8 333.1,180.0 C335.0,180.2 336.6,181.3 337.3,181.6" fill="none" stroke="#777" stroke-width="2.5" clip-path="url(#sweep00010)"/>
<path d="M-117.9,202.6 C-116.7,202.6 -113.2,202.6 -110.9,202.6 C-108.5,202.6 -106.1,202.6 -103.7,202.6 C-101.3,202.6 -98.8,201.6 -96.4,202.6 C-94.0,203.5 -91.6,206.3 -89.2,208.2 C-86.8,210.1 -84.4,212.0 -82.0,213.8 C-79.6,215.7 -77.3,218.6 -74.9,219.5 C-72.6,220.4 -70.3,219.2 -68.0,219.1 C-65.6,219.0 -63.2,218.8 -60.7,218.7 C-58.3,218.6 -55.8,219.0 -53.3,218.3 C-50.9,217.5 -48.6,215.6 -46.2,214.2 C-43.8,212.9 -41.4,211.9 -39.0,210.2 C-36.7,208.5 -34.3,205.5 -31.9,204.2 C-29.5,202.8 -27.1,202.4 -24.7,202.1 C-22.4,201.9 -20.1,202.3 -17.7,202.6 C-15.3,202.8 -12.9,203.1 -10.6,203.4 C-8.2,203.6 -5.8,204.2 -3.4,204.2 C-1.0,204.1 1.4,202.8 3.8,203.0 C6.2,203.1 8.6,204.6 11.0,205.0 C13.4,205.4 15.8,204.8 18.2,205.4 C20.6,205.9 22.9,207.5 25.3,208.2 C27.7,208.9 30.0,209.0 32.4,209.4 C34.8,209.8 37.3,210.3 39.6,210.6 C42.0,210.9 44.4,210.4 46.7,211.0 C49.1,211.6 51.5,213.8 53.9,214.3 C56.3,214.7 58.7,214.2 61.1,214.0 C63.5,213.8 65.8,213.5 68.2,213.2 C70.6,212.9 73.0,213.3 75.4,212.4 C77.8,211.5 80.2,208.7 82.6,207.8 C85.0,206.9 87.4,207.0 89.7,207.3 C92.1,207.5 94.5,207.6 96.9,209.1 C99.3,210.7 101.7,215.9 104.0,216.4 C106.4,216.9 108.8,214.3 111.2,212.1 C113.6,209.9 116.0,205.0 118.3,203.0 C120.7,200.9 123.1,199.5 125.5,199.9 C127.9,200.3 130.3,203.5 132.7,205.4 C135.1,207.2 137.5,210.4 139.9,211.0 C142.2,211.7 144.6,210.0 147.0,209.4 C149.4,208.8 151.8,208.5 154.2,207.2 C156.6,205.9 158.9,203.5 161.3,201.6 C163.7,199.8 166.1,197.7 168.5,196.1 C170.9,194.5 173.2,193.0 175.6,191.9 C178.0,190.9 180.4,190.4 182.8,189.9 C185.2,189.5 187.6,189.7 189.9,189.2 C192.3,188.8 194.7,188.2 197.1,187.4 C199.5,186.5 201.9,183.5 204.3,184.1 C206.7,184.7 209.1,190.0 211.4,191.0 C213.8,192.0 216.2,189.9 218.6,189.9 C221.0,189.9 223.4,192.6 225.7,191.1 C228.1,189.5 230.5,182.9 232.9,180.6 C235.3,178.3 237.7,178.4 240.1,177.2 C242.5,175.9 244.8,174.0 247.2,172.9 C249.6,171.8 252.0,169.8 254.4,170.6 C256.8,171.5 259.2,176.7 261.6,178.0 C263.9,179.2 266.3,178.2 268.7,178.0 C271.1,177.7 273.5,178.4 275.9,176.6 C278.3,174.9 280.6,169.2 283.0,167.5 C285.4,165.8 287.8,166.3 290.2,166.5 C292.6,166.6 295.0,168.7 297.3,168.4 C299.7,168.1 302.1,165.4 304.5,164.6 C306.9,163.7 309.3,164.2 311.7,163.4 C314.1,162.6 316.4,159.5 318.8,159.7 C321.2,159.9 323.6,163.7 326.0,164.4 C328.4,165.1 330.8,164.5 333.1,164.0 C335.5,163.6 337.9,163.2 340.3,161.9 C342.7,160.7 345.1,157.9 347.5,156.7 C349.8,155.5 352.2,155.6 354.6,154.6 C357.0,153.6 359.4,152.2 361.8,150.6 C364.2,148.9 366.6,146.9 368.9,144.7 C371.3,142.6 373.7,139.1 376.1,137.6 C378.5,136.2 380.9,136.9 383.3,136.1 C385.6,135.3 388.0,133.2 390.4,132.8 C392.8,132.5 395.2,134.4 397.6,133.9 C400.0,133.3 402.4,131.1 404.7,129.6 C407.1,128.1 409.5,127.0 411.9,124.8 C414.3,122.6 416.7,118.0 419.1,116.2 C421.4,114.3 423.8,114.0 426.2,113.7 C428.6,113.4 431.0,114.2 433.4,114.5 C435.8,114.7 438.4,114.9 440.5,115.3 C442.7,115.7 445.3,116.6 446.3,116.9" fill="none" stroke="#1a6e77" stroke-width="2.5" clip-path="url(#sweep00010)"/>
<path d="M 337.3,175.6 L 343.3,181.6 L 337.3,187.6 L 331.3,181.6 Z" fill="#ded5bd" stroke="#777" stroke-width="2"><title>baseline: mean finish 2.6k, train 0.17</title></path>
<path d="M 446.3,110.9 L 452.3,116.9 L 446.3,122.9 L 440.3,116.9 Z" fill="#ded5bd" stroke="#1a6e77" stroke-width="2"><title>elicited: mean finish 9.8k, train 0.60</title></path>
<text x="728" y="14" text-anchor="middle" font-size="14.5" fill="#333" font-weight="700">Byron</text>
<line x1="532" y1="208.0" x2="924" y2="208.0" stroke="#333" stroke-opacity="0.10"/>
<text x="524" y="212.0" text-anchor="end" font-size="13" fill="#333">0.00</text>
<line x1="532" y1="170.1" x2="924" y2="170.1" stroke="#333" stroke-opacity="0.10"/>
<text x="524" y="174.1" text-anchor="end" font-size="13" fill="#333">0.25</text>
<line x1="532" y1="132.2" x2="924" y2="132.2" stroke="#333" stroke-opacity="0.10"/>
<text x="524" y="136.2" text-anchor="end" font-size="13" fill="#333">0.50</text>
<line x1="532" y1="94.2" x2="924" y2="94.2" stroke="#333" stroke-opacity="0.10"/>
<text x="524" y="98.2" text-anchor="end" font-size="13" fill="#333">0.75</text>
<line x1="532" y1="56.3" x2="924" y2="56.3" stroke="#333" stroke-opacity="0.10"/>
<text x="524" y="60.3" text-anchor="end" font-size="13" fill="#333">1.00</text>
<line x1="540.6" y1="26" x2="540.6" y2="208" stroke="#333" stroke-opacity="0.1"/>
<text x="540.6" y="226" text-anchor="middle" font-size="13" fill="#333">100</text>
<line x1="597.4" y1="26" x2="597.4" y2="208" stroke="#333" stroke-opacity="0.1"/>
<text x="597.4" y="226" text-anchor="middle" font-size="13" fill="#333">200</text>
<line x1="672.4" y1="26" x2="672.4" y2="208" stroke="#333" stroke-opacity="0.04"/>
<line x1="729.2" y1="26" x2="729.2" y2="208" stroke="#333" stroke-opacity="0.1"/>
<text x="729.2" y="226" text-anchor="middle" font-size="13" fill="#333">1k</text>
<line x1="785.9" y1="26" x2="785.9" y2="208" stroke="#333" stroke-opacity="0.1"/>
<text x="785.9" y="226" text-anchor="middle" font-size="13" fill="#333">2k</text>
<line x1="860.9" y1="26" x2="860.9" y2="208" stroke="#333" stroke-opacity="0.04"/>
<line x1="917.7" y1="26" x2="917.7" y2="208" stroke="#333" stroke-opacity="0.10"/>
<text x="917.7" y="226" text-anchor="middle" font-size="13" fill="#333">10k</text>
<line x1="532" y1="26" x2="532" y2="208" stroke="#333" stroke-width="1.5"/>
<line x1="532" y1="208" x2="924" y2="208" stroke="#333" stroke-width="1.5"/>
<text x="728" y="244" text-anchor="middle" font-size="13.5" fill="#333">labels used (log scale)</text>
<text x="483" y="117" text-anchor="middle" font-size="13.5" fill="#333" transform="rotate(-90 483 117)">latest train score</text>
<g><line x1="532" y1="159.4" x2="924" y2="159.4" stroke="#777" stroke-width="1.4" stroke-dasharray="6 5" stroke-opacity="0.75"/><text x="920.0" y="155.4" text-anchor="end" font-size="11.5" fill="#777">eval 0.32</text></g>
<g><line x1="532" y1="101.7" x2="924" y2="101.7" stroke="#1a6e77" stroke-width="1.4" stroke-dasharray="6 5" stroke-opacity="0.75"/><text x="920.0" y="97.7" text-anchor="end" font-size="11.5" fill="#1a6e77">eval 0.70</text></g>
<clipPath id="sweep4700010"><rect x="530" y="24" width="396" height="186"/></clipPath>
<path d="M352.1,199.2 C353.3,199.2 356.8,199.2 359.1,199.2 C361.5,199.2 363.9,199.2 366.3,199.2 C368.7,199.2 371.2,199.4 373.6,199.2 C376.0,199.0 378.4,198.6 380.8,198.3 C383.2,197.9 385.6,197.6 388.0,197.3 C390.4,197.0 392.7,196.8 395.1,196.4 C397.4,196.0 399.7,195.3 402.0,194.8 C404.4,194.3 406.8,193.8 409.3,193.3 C411.7,192.7 414.2,191.8 416.7,191.7 C419.1,191.5 421.4,192.1 423.8,192.4 C426.2,192.6 428.6,193.1 431.0,193.0 C433.3,192.9 435.7,192.3 438.1,191.7 C440.5,191.2 442.9,190.5 445.3,189.8 C447.6,189.1 449.9,187.9 452.3,187.4 C454.7,186.8 457.1,186.8 459.4,186.6 C461.8,186.3 464.2,186.0 466.6,185.7 C469.0,185.4 471.4,184.8 473.8,184.8 C476.2,184.8 478.6,185.5 481.0,185.6 C483.4,185.7 485.8,185.4 488.2,185.4 C490.6,185.4 492.9,185.6 495.3,185.5 C497.7,185.5 500.0,184.9 502.4,185.2 C504.8,185.5 507.3,186.9 509.6,187.4 C512.0,187.9 514.4,188.2 516.7,188.4 C519.1,188.5 521.5,188.7 523.9,188.4 C526.3,188.2 528.7,187.1 531.1,186.8 C533.5,186.5 535.8,186.8 538.2,186.8 C540.6,186.8 543.0,186.9 545.4,186.6 C547.8,186.3 550.2,186.0 552.6,185.0 C555.0,184.0 557.4,182.4 559.7,180.8 C562.1,179.2 564.5,177.1 566.9,175.5 C569.3,173.8 571.7,171.9 574.0,171.1 C576.4,170.3 578.8,171.2 581.2,170.9 C583.6,170.5 586.0,169.1 588.3,169.0 C590.7,169.0 593.1,170.2 595.5,170.3 C597.9,170.4 600.3,169.5 602.7,169.7 C605.1,170.0 607.5,171.0 609.9,171.8 C612.2,172.5 614.6,174.2 617.0,174.4 C619.4,174.6 621.8,173.2 624.2,173.1 C626.6,173.1 628.9,174.0 631.3,174.2 C633.7,174.3 636.1,174.3 638.5,174.1 C640.9,173.8 643.2,173.1 645.6,172.7 C648.0,172.2 650.4,172.2 652.8,171.2 C655.2,170.2 657.6,167.2 659.9,166.8 C662.3,166.4 664.7,168.3 667.1,168.9 C669.5,169.4 671.9,170.4 674.3,170.1 C676.7,169.8 679.1,167.8 681.4,167.2 C683.8,166.6 686.2,167.3 688.6,166.4 C691.0,165.4 693.4,161.8 695.7,161.5 C698.1,161.2 700.5,164.3 702.9,164.7 C705.3,165.0 707.7,163.4 710.1,163.5 C712.5,163.5 714.8,164.8 717.2,165.0 C719.6,165.1 722.0,164.6 724.4,164.5 C726.8,164.5 729.2,165.2 731.6,164.8 C733.9,164.3 736.3,163.2 738.7,162.0 C741.1,160.7 743.5,158.3 745.9,157.0 C748.3,155.7 750.6,154.9 753.0,154.2 C755.4,153.5 757.8,152.7 760.2,152.7 C762.6,152.7 765.0,153.9 767.3,153.9 C769.7,153.9 772.1,152.9 774.5,152.9 C776.9,152.8 779.3,154.3 781.7,153.8 C784.1,153.2 786.4,150.5 788.8,149.5 C791.2,148.5 793.6,148.4 796.0,147.9 C798.4,147.3 801.8,146.3 803.1,146.3 C804.5,146.4 804.0,147.9 804.2,148.2 L804.2,177.9 C804.0,177.7 804.5,176.9 803.1,176.6 C801.8,176.4 798.4,176.4 796.0,176.5 C793.6,176.5 791.2,176.4 788.8,177.0 C786.4,177.6 784.1,179.9 781.7,180.2 C779.3,180.6 776.9,179.3 774.5,179.0 C772.1,178.7 769.7,179.1 767.3,178.5 C765.0,178.0 762.6,175.9 760.2,175.7 C757.8,175.5 755.4,176.7 753.0,177.3 C750.6,177.8 748.3,178.4 745.9,179.0 C743.5,179.7 741.1,181.1 738.7,181.4 C736.3,181.7 733.9,180.9 731.6,180.9 C729.2,180.9 726.8,181.3 724.4,181.3 C722.0,181.2 719.6,180.8 717.2,180.5 C714.8,180.3 712.5,179.9 710.1,179.8 C707.7,179.6 705.3,180.1 702.9,179.7 C700.5,179.3 698.1,177.0 695.7,177.2 C693.4,177.4 691.0,180.3 688.6,180.6 C686.2,181.0 683.8,179.1 681.4,179.2 C679.1,179.4 676.7,181.4 674.3,181.8 C671.9,182.2 669.5,181.7 667.1,181.6 C664.7,181.5 662.3,181.0 659.9,181.3 C657.6,181.6 655.2,183.3 652.8,183.4 C650.4,183.6 648.0,181.8 645.6,182.0 C643.2,182.2 640.9,184.0 638.5,184.6 C636.1,185.2 633.7,185.1 631.3,185.6 C628.9,186.1 626.6,187.5 624.2,187.7 C621.8,187.9 619.4,187.3 617.0,186.8 C614.6,186.3 612.2,185.2 609.9,184.8 C607.5,184.4 605.1,184.0 602.7,184.3 C600.3,184.6 597.9,186.1 595.5,186.6 C593.1,187.0 590.7,186.8 588.3,186.9 C586.0,187.1 583.6,187.9 581.2,187.6 C578.8,187.4 576.4,185.7 574.0,185.6 C571.7,185.6 569.3,186.9 566.9,187.4 C564.5,187.9 562.1,188.3 559.7,188.8 C557.4,189.3 555.0,190.2 552.6,190.4 C550.2,190.7 547.8,189.8 545.4,190.2 C543.0,190.7 540.6,192.1 538.2,193.2 C535.8,194.3 533.5,195.3 531.1,196.6 C528.7,197.9 526.3,200.2 523.9,200.7 C521.5,201.3 519.1,200.7 516.7,199.8 C514.4,198.9 512.0,196.5 509.6,195.4 C507.3,194.3 504.8,193.6 502.4,193.3 C500.0,193.0 497.7,193.0 495.3,193.6 C492.9,194.2 490.6,196.3 488.2,196.8 C485.8,197.3 483.4,196.8 481.0,196.5 C478.6,196.2 476.2,195.6 473.8,195.3 C471.4,195.0 469.0,194.8 466.6,195.0 C464.2,195.2 461.8,196.0 459.4,196.5 C457.1,197.0 454.7,197.0 452.3,198.0 C449.9,199.0 447.6,201.3 445.3,202.6 C442.9,203.9 440.5,205.0 438.1,205.9 C435.7,206.8 433.3,207.9 431.0,208.1 C428.6,208.3 426.2,207.4 423.8,207.0 C421.4,206.6 419.1,206.1 416.7,205.9 C414.2,205.8 411.7,206.1 409.3,206.1 C406.8,206.2 404.4,206.2 402.0,206.3 C399.7,206.4 397.4,205.9 395.1,206.5 C392.7,207.1 390.4,208.6 388.0,209.6 C385.6,210.7 383.2,211.7 380.8,212.8 C378.4,213.8 376.0,215.4 373.6,215.9 C371.2,216.4 368.7,215.9 366.3,215.9 C363.9,215.9 361.5,215.9 359.1,215.9 C356.8,215.9 353.3,215.9 352.1,215.9 Z" fill="#777" fill-opacity="0.15" stroke="none" clip-path="url(#sweep4700010)"/>
<path d="M352.1,191.0 C353.3,191.0 356.8,191.0 359.1,191.0 C361.5,191.0 363.9,191.0 366.3,191.0 C368.7,191.0 371.2,191.3 373.6,191.0 C376.0,190.7 378.4,189.8 380.8,189.1 C383.2,188.5 385.6,187.9 388.0,187.2 C390.4,186.6 392.7,184.9 395.1,185.3 C397.4,185.8 399.7,188.3 402.0,189.8 C404.4,191.3 406.8,192.8 409.3,194.3 C411.7,195.8 414.2,198.1 416.7,198.7 C419.1,199.3 421.4,198.2 423.8,197.9 C426.2,197.6 428.6,197.8 431.0,197.0 C433.3,196.2 435.7,194.3 438.1,193.2 C440.5,192.0 442.9,191.2 445.3,190.2 C447.6,189.2 449.9,188.1 452.3,187.2 C454.7,186.3 457.1,185.6 459.4,184.9 C461.8,184.1 464.2,183.3 466.6,182.5 C469.0,181.8 471.4,180.2 473.8,180.2 C476.2,180.2 478.6,181.7 481.0,182.4 C483.4,183.2 485.8,184.1 488.2,184.7 C490.6,185.2 492.9,185.7 495.3,185.7 C497.7,185.6 500.0,184.8 502.4,184.4 C504.8,184.0 507.3,183.4 509.6,183.2 C512.0,182.9 514.4,183.0 516.7,182.9 C519.1,182.9 521.5,183.0 523.9,182.7 C526.3,182.5 528.7,181.6 531.1,181.3 C533.5,180.9 535.8,180.9 538.2,180.8 C540.6,180.7 543.0,181.6 545.4,180.6 C547.8,179.7 550.2,177.0 552.6,174.8 C555.0,172.7 557.4,168.9 559.7,167.6 C562.1,166.3 564.5,166.2 566.9,167.0 C569.3,167.9 571.7,170.8 574.0,172.6 C576.4,174.3 578.8,176.7 581.2,177.5 C583.6,178.4 586.0,177.9 588.3,177.6 C590.7,177.4 593.1,176.2 595.5,175.9 C597.9,175.7 600.3,176.3 602.7,176.2 C605.1,176.1 607.5,176.0 609.9,175.4 C612.2,174.8 614.6,174.5 617.0,172.5 C619.4,170.5 621.8,166.3 624.2,163.2 C626.6,160.0 628.9,155.9 631.3,153.5 C633.7,151.1 636.1,150.0 638.5,149.0 C640.9,148.1 643.2,148.6 645.6,147.7 C648.0,146.9 650.4,144.6 652.8,144.2 C655.2,143.7 657.6,145.1 659.9,144.9 C662.3,144.7 664.7,143.3 667.1,142.7 C669.5,142.2 671.9,143.7 674.3,141.7 C676.7,139.7 679.1,133.2 681.4,130.5 C683.8,127.7 686.2,125.9 688.6,125.2 C691.0,124.4 693.4,125.4 695.7,126.1 C698.1,126.7 700.5,127.8 702.9,129.1 C705.3,130.3 707.7,133.6 710.1,133.8 C712.5,133.9 714.8,130.7 717.2,129.9 C719.6,129.1 722.0,129.2 724.4,129.0 C726.8,128.8 729.2,128.6 731.6,128.8 C733.9,129.0 736.3,128.7 738.7,130.0 C741.1,131.3 743.5,135.3 745.9,136.6 C748.3,137.9 750.6,137.4 753.0,137.8 C755.4,138.1 757.8,139.4 760.2,138.8 C762.6,138.3 765.0,135.6 767.3,134.4 C769.7,133.2 772.1,132.3 774.5,131.6 C776.9,130.9 779.3,129.9 781.7,130.2 C784.1,130.5 786.4,133.2 788.8,133.5 C791.2,133.8 793.6,132.9 796.0,132.0 C798.4,131.1 800.8,128.9 803.1,128.1 C805.5,127.4 807.9,127.4 810.3,127.4 C812.7,127.5 815.1,128.7 817.5,128.7 C819.8,128.6 822.2,128.1 824.6,127.3 C827.0,126.5 829.4,125.2 831.8,123.8 C834.2,122.4 836.6,119.3 838.9,119.0 C841.3,118.8 843.7,122.9 846.1,122.3 C848.5,121.6 850.9,116.9 853.3,115.1 C855.6,113.4 858.0,113.3 860.4,111.7 C862.8,110.1 865.2,107.2 867.6,105.3 C870.0,103.4 872.4,101.5 874.7,100.3 C877.1,99.0 879.5,98.7 881.9,97.9 C884.3,97.0 886.7,94.8 889.1,95.1 C891.4,95.4 893.8,98.7 896.2,99.5 C898.6,100.3 901.0,99.6 903.4,99.7 C905.8,99.9 908.6,100.7 910.5,100.3 C912.5,99.9 914.5,97.9 915.2,97.4 L915.2,129.6 C914.5,129.2 912.5,127.6 910.5,126.8 C908.6,126.1 905.8,125.7 903.4,125.0 C901.0,124.3 898.6,123.2 896.2,122.7 C893.8,122.2 891.4,121.4 889.1,122.2 C886.7,122.9 884.3,125.1 881.9,127.3 C879.5,129.5 877.1,132.1 874.7,135.2 C872.4,138.3 870.0,142.9 867.6,145.8 C865.2,148.7 862.8,151.1 860.4,152.6 C858.0,154.1 855.6,154.3 853.3,154.8 C850.9,155.3 848.5,156.5 846.1,155.8 C843.7,155.1 841.3,151.8 838.9,150.8 C836.6,149.8 834.2,149.5 831.8,149.8 C829.4,150.2 827.0,151.6 824.6,152.9 C822.2,154.1 819.8,156.5 817.5,157.5 C815.1,158.4 812.7,158.3 810.3,158.6 C807.9,159.0 805.5,159.5 803.1,159.7 C800.8,159.9 798.4,159.3 796.0,159.8 C793.6,160.4 791.2,163.2 788.8,162.8 C786.4,162.3 784.1,158.1 781.7,157.2 C779.3,156.3 776.9,157.4 774.5,157.5 C772.1,157.5 769.7,155.9 767.3,157.3 C765.0,158.8 762.6,164.4 760.2,166.1 C757.8,167.9 755.4,167.3 753.0,168.0 C750.6,168.6 748.3,170.8 745.9,170.2 C743.5,169.6 741.1,165.7 738.7,164.5 C736.3,163.2 733.9,162.4 731.6,162.7 C729.2,163.0 726.8,165.0 724.4,166.1 C722.0,167.2 719.6,168.2 717.2,169.5 C714.8,170.8 712.5,173.8 710.1,173.8 C707.7,173.7 705.3,169.9 702.9,169.0 C700.5,168.1 698.1,168.7 695.7,168.4 C693.4,168.1 691.0,166.8 688.6,167.0 C686.2,167.3 683.8,168.5 681.4,170.1 C679.1,171.6 676.7,175.7 674.3,176.2 C671.9,176.7 669.5,172.8 667.1,173.0 C664.7,173.2 662.3,177.0 659.9,177.3 C657.6,177.5 655.2,173.7 652.8,174.3 C650.4,174.8 648.0,180.2 645.6,180.7 C643.2,181.1 640.9,177.2 638.5,177.2 C636.1,177.2 633.7,179.4 631.3,180.4 C628.9,181.4 626.6,182.1 624.2,183.1 C621.8,184.0 619.4,185.8 617.0,185.9 C614.6,186.0 612.2,183.6 609.9,183.5 C607.5,183.5 605.1,184.7 602.7,185.5 C600.3,186.3 597.9,187.1 595.5,188.1 C593.1,189.1 590.7,190.5 588.3,191.5 C586.0,192.5 583.6,194.1 581.2,194.2 C578.8,194.4 576.4,193.2 574.0,192.2 C571.7,191.2 569.3,189.4 566.9,188.1 C564.5,186.8 562.1,184.9 559.7,184.5 C557.4,184.1 555.0,185.1 552.6,185.6 C550.2,186.2 547.8,187.5 545.4,187.9 C543.0,188.3 540.6,187.8 538.2,188.1 C535.8,188.3 533.5,188.2 531.1,189.3 C528.7,190.4 526.3,193.4 523.9,194.9 C521.5,196.4 519.1,197.4 516.7,198.4 C514.4,199.5 512.0,200.3 509.6,201.0 C507.3,201.8 504.8,202.3 502.4,202.9 C500.0,203.6 497.7,205.3 495.3,204.8 C492.9,204.4 490.6,202.1 488.2,200.2 C485.8,198.4 483.4,195.9 481.0,193.7 C478.6,191.5 476.2,187.8 473.8,187.2 C471.4,186.6 469.0,189.0 466.6,190.0 C464.2,190.9 461.8,191.8 459.4,192.8 C457.1,193.7 454.7,194.9 452.3,195.5 C449.9,196.2 447.6,196.5 445.3,196.9 C442.9,197.4 440.5,197.5 438.1,198.3 C435.7,199.1 433.3,200.9 431.0,201.8 C428.6,202.7 426.2,203.1 423.8,203.8 C421.4,204.5 419.1,205.4 416.7,205.9 C414.2,206.4 411.7,206.4 409.3,206.7 C406.8,207.0 404.4,207.2 402.0,207.5 C399.7,207.8 397.4,207.5 395.1,208.3 C392.7,209.1 390.4,211.0 388.0,212.3 C385.6,213.6 383.2,214.9 380.8,216.2 C378.4,217.5 376.0,219.5 373.6,220.1 C371.2,220.8 368.7,220.1 366.3,220.1 C363.9,220.1 361.5,220.1 359.1,220.1 C356.8,220.1 353.3,220.1 352.1,220.1 Z" fill="#1a6e77" fill-opacity="0.15" stroke="none" clip-path="url(#sweep4700010)"/>
<path d="M352.1,207.6 C353.3,207.6 356.8,207.6 359.1,207.6 C361.5,207.6 363.9,207.6 366.3,207.6 C368.7,207.6 371.2,207.9 373.6,207.6 C376.0,207.2 378.4,206.2 380.8,205.5 C383.2,204.8 385.6,204.2 388.0,203.5 C390.4,202.8 392.7,201.9 395.1,201.4 C397.4,200.9 399.7,200.8 402.0,200.6 C404.4,200.3 406.8,200.0 409.3,199.7 C411.7,199.4 414.2,198.8 416.7,198.8 C419.1,198.8 421.4,199.4 423.8,199.7 C426.2,200.0 428.6,200.7 431.0,200.6 C433.3,200.4 435.7,199.5 438.1,198.8 C440.5,198.1 442.9,197.2 445.3,196.2 C447.6,195.2 449.9,193.5 452.3,192.7 C454.7,191.9 457.1,191.9 459.4,191.5 C461.8,191.1 464.2,190.6 466.6,190.3 C469.0,190.1 471.4,189.9 473.8,190.1 C476.2,190.2 478.6,190.9 481.0,191.0 C483.4,191.2 485.8,191.4 488.2,191.1 C490.6,190.9 492.9,189.9 495.3,189.6 C497.7,189.3 500.0,188.9 502.4,189.2 C504.8,189.5 507.3,190.6 509.6,191.4 C512.0,192.2 514.4,193.6 516.7,194.1 C519.1,194.6 521.5,195.0 523.9,194.6 C526.3,194.2 528.7,192.5 531.1,191.7 C533.5,190.9 535.8,190.5 538.2,190.0 C540.6,189.5 543.0,188.8 545.4,188.4 C547.8,188.1 550.2,188.3 552.6,187.7 C555.0,187.1 557.4,185.8 559.7,184.8 C562.1,183.8 564.5,182.5 566.9,181.4 C569.3,180.4 571.7,178.7 574.0,178.4 C576.4,178.0 578.8,179.3 581.2,179.3 C583.6,179.2 586.0,178.1 588.3,178.0 C590.7,177.9 593.1,178.6 595.5,178.4 C597.9,178.3 600.3,177.0 602.7,177.0 C605.1,177.0 607.5,177.7 609.9,178.3 C612.2,178.9 614.6,180.3 617.0,180.6 C619.4,181.0 621.8,180.5 624.2,180.4 C626.6,180.3 628.9,180.1 631.3,179.9 C633.7,179.7 636.1,179.8 638.5,179.4 C640.9,178.9 643.2,177.7 645.6,177.3 C648.0,177.0 650.4,177.9 652.8,177.3 C655.2,176.8 657.6,174.4 659.9,174.0 C662.3,173.7 664.7,174.9 667.1,175.3 C669.5,175.6 671.9,176.3 674.3,175.9 C676.7,175.6 679.1,173.6 681.4,173.2 C683.8,172.8 686.2,174.2 688.6,173.5 C691.0,172.9 693.4,169.6 695.7,169.3 C698.1,169.1 700.5,171.8 702.9,172.2 C705.3,172.6 707.7,171.5 710.1,171.6 C712.5,171.7 714.8,172.5 717.2,172.7 C719.6,173.0 722.0,172.9 724.4,172.9 C726.8,172.9 729.2,173.0 731.6,172.8 C733.9,172.6 736.3,172.5 738.7,171.7 C741.1,170.9 743.5,169.0 745.9,168.0 C748.3,167.0 750.6,166.4 753.0,165.7 C755.4,165.1 757.8,164.1 760.2,164.2 C762.6,164.3 765.0,165.9 767.3,166.2 C769.7,166.5 772.1,165.8 774.5,165.9 C776.9,166.1 779.3,167.4 781.7,167.0 C784.1,166.5 786.4,164.0 788.8,163.2 C791.2,162.4 793.6,162.5 796.0,162.2 C798.4,161.9 801.8,161.3 803.1,161.5 C804.5,161.6 804.0,162.8 804.2,163.0" fill="none" stroke="#777" stroke-width="2.5" clip-path="url(#sweep4700010)"/>
<path d="M352.1,205.6 C353.3,205.6 356.8,205.6 359.1,205.6 C361.5,205.6 363.9,205.6 366.3,205.6 C368.7,205.6 371.2,206.1 373.6,205.6 C376.0,205.1 378.4,203.6 380.8,202.7 C383.2,201.7 385.6,200.7 388.0,199.8 C390.4,198.8 392.7,197.0 395.1,196.8 C397.4,196.7 399.7,198.1 402.0,198.7 C404.4,199.3 406.8,199.9 409.3,200.5 C411.7,201.1 414.2,202.3 416.7,202.3 C419.1,202.4 421.4,201.3 423.8,200.9 C426.2,200.4 428.6,200.2 431.0,199.4 C433.3,198.5 435.7,196.7 438.1,195.7 C440.5,194.8 442.9,194.3 445.3,193.6 C447.6,192.8 449.9,192.2 452.3,191.4 C454.7,190.6 457.1,189.7 459.4,188.8 C461.8,188.0 464.2,187.1 466.6,186.3 C469.0,185.4 471.4,183.4 473.8,183.7 C476.2,184.0 478.6,186.6 481.0,188.1 C483.4,189.5 485.8,191.3 488.2,192.5 C490.6,193.7 492.9,195.1 495.3,195.3 C497.7,195.5 500.0,194.2 502.4,193.7 C504.8,193.1 507.3,192.6 509.6,192.1 C512.0,191.6 514.4,191.2 516.7,190.7 C519.1,190.1 521.5,189.7 523.9,188.8 C526.3,187.9 528.7,186.0 531.1,185.3 C533.5,184.6 535.8,184.6 538.2,184.4 C540.6,184.3 543.0,185.0 545.4,184.3 C547.8,183.6 550.2,181.6 552.6,180.2 C555.0,178.9 557.4,176.5 559.7,176.0 C562.1,175.6 564.5,176.5 566.9,177.6 C569.3,178.6 571.7,181.0 574.0,182.4 C576.4,183.8 578.8,185.5 581.2,185.9 C583.6,186.3 586.0,185.2 588.3,184.6 C590.7,183.9 593.1,182.6 595.5,182.0 C597.9,181.4 600.3,181.3 602.7,180.9 C605.1,180.4 607.5,179.7 609.9,179.5 C612.2,179.2 614.6,180.3 617.0,179.2 C619.4,178.2 621.8,175.2 624.2,173.1 C626.6,171.1 628.9,168.6 631.3,167.0 C633.7,165.3 636.1,163.6 638.5,163.1 C640.9,162.7 643.2,164.9 645.6,164.2 C648.0,163.6 650.4,159.7 652.8,159.2 C655.2,158.7 657.6,161.3 659.9,161.1 C662.3,160.9 664.7,158.2 667.1,157.9 C669.5,157.5 671.9,160.2 674.3,159.0 C676.7,157.7 679.1,152.4 681.4,150.3 C683.8,148.1 686.2,146.6 688.6,146.1 C691.0,145.6 693.4,146.8 695.7,147.2 C698.1,147.7 700.5,147.9 702.9,149.0 C705.3,150.1 707.7,153.6 710.1,153.8 C712.5,153.9 714.8,150.7 717.2,149.7 C719.6,148.7 722.0,148.2 724.4,147.6 C726.8,146.9 729.2,145.8 731.6,145.8 C733.9,145.7 736.3,145.9 738.7,147.2 C741.1,148.5 743.5,152.5 745.9,153.4 C748.3,154.3 750.6,153.0 753.0,152.9 C755.4,152.7 757.8,153.6 760.2,152.5 C762.6,151.3 765.0,147.2 767.3,145.9 C769.7,144.5 772.1,144.9 774.5,144.5 C776.9,144.2 779.3,143.1 781.7,143.7 C784.1,144.3 786.4,147.8 788.8,148.1 C791.2,148.5 793.6,146.6 796.0,145.9 C798.4,145.2 800.8,144.4 803.1,143.9 C805.5,143.4 807.9,143.2 810.3,143.0 C812.7,142.9 815.1,143.6 817.5,143.1 C819.8,142.6 822.2,141.1 824.6,140.1 C827.0,139.0 829.4,137.7 831.8,136.8 C834.2,135.9 836.6,134.5 838.9,134.9 C841.3,135.3 843.7,139.0 846.1,139.0 C848.5,139.1 850.9,136.1 853.3,135.0 C855.6,133.8 858.0,133.7 860.4,132.2 C862.8,130.6 865.2,128.0 867.6,125.6 C870.0,123.2 872.4,119.9 874.7,117.8 C877.1,115.6 879.5,114.1 881.9,112.6 C884.3,111.1 886.7,108.9 889.1,108.6 C891.4,108.4 893.8,110.5 896.2,111.1 C898.6,111.7 901.0,112.0 903.4,112.4 C905.8,112.8 908.6,113.4 910.5,113.6 C912.5,113.7 914.5,113.5 915.2,113.5" fill="none" stroke="#1a6e77" stroke-width="2.5" clip-path="url(#sweep4700010)"/>
<path d="M 804.2,157.0 L 810.2,163.0 L 804.2,169.0 L 798.2,163.0 Z" fill="#ded5bd" stroke="#777" stroke-width="2"><title>baseline: mean finish 2.5k, train 0.30</title></path>
<path d="M 915.2,107.5 L 921.2,113.5 L 915.2,119.5 L 909.2,113.5 Z" fill="#ded5bd" stroke="#1a6e77" stroke-width="2"><title>elicited: mean finish 9.7k, train 0.62</title></path>
<text x="258" y="264" text-anchor="middle" font-size="14.5" fill="#333" font-weight="700">Browning</text>
<line x1="62" y1="458.0" x2="454" y2="458.0" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="462.0" text-anchor="end" font-size="13" fill="#333">0.00</text>
<line x1="62" y1="420.1" x2="454" y2="420.1" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="424.1" text-anchor="end" font-size="13" fill="#333">0.25</text>
<line x1="62" y1="382.2" x2="454" y2="382.2" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="386.2" text-anchor="end" font-size="13" fill="#333">0.50</text>
<line x1="62" y1="344.2" x2="454" y2="344.2" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="348.2" text-anchor="end" font-size="13" fill="#333">0.75</text>
<line x1="62" y1="306.3" x2="454" y2="306.3" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="310.3" text-anchor="end" font-size="13" fill="#333">1.00</text>
<line x1="70.6" y1="276" x2="70.6" y2="458" stroke="#333" stroke-opacity="0.1"/>
<text x="70.6" y="476" text-anchor="middle" font-size="13" fill="#333">100</text>
<line x1="127.4" y1="276" x2="127.4" y2="458" stroke="#333" stroke-opacity="0.1"/>
<text x="127.4" y="476" text-anchor="middle" font-size="13" fill="#333">200</text>
<line x1="202.4" y1="276" x2="202.4" y2="458" stroke="#333" stroke-opacity="0.04"/>
<line x1="259.2" y1="276" x2="259.2" y2="458" stroke="#333" stroke-opacity="0.1"/>
<text x="259.2" y="476" text-anchor="middle" font-size="13" fill="#333">1k</text>
<line x1="315.9" y1="276" x2="315.9" y2="458" stroke="#333" stroke-opacity="0.1"/>
<text x="315.9" y="476" text-anchor="middle" font-size="13" fill="#333">2k</text>
<line x1="390.9" y1="276" x2="390.9" y2="458" stroke="#333" stroke-opacity="0.04"/>
<line x1="447.7" y1="276" x2="447.7" y2="458" stroke="#333" stroke-opacity="0.10"/>
<text x="447.7" y="476" text-anchor="middle" font-size="13" fill="#333">10k</text>
<line x1="62" y1="276" x2="62" y2="458" stroke="#333" stroke-width="1.5"/>
<line x1="62" y1="458" x2="454" y2="458" stroke="#333" stroke-width="1.5"/>
<text x="258" y="494" text-anchor="middle" font-size="13.5" fill="#333">labels used (log scale)</text>
<text x="13" y="367" text-anchor="middle" font-size="13.5" fill="#333" transform="rotate(-90 13 367)">latest train score</text>
<g><line x1="62" y1="357.7" x2="454" y2="357.7" stroke="#777" stroke-width="1.4" stroke-dasharray="6 5" stroke-opacity="0.75"/><text x="450.0" y="353.7" text-anchor="end" font-size="11.5" fill="#777">eval 0.66</text></g>
<g><line x1="62" y1="329.0" x2="454" y2="329.0" stroke="#1a6e77" stroke-width="1.4" stroke-dasharray="6 5" stroke-opacity="0.75"/><text x="450.0" y="325.0" text-anchor="end" font-size="11.5" fill="#1a6e77">eval 0.85</text></g>
<clipPath id="sweep0250010"><rect x="60" y="274" width="396" height="186"/></clipPath>
<path d="M-117.9,462.9 C-116.7,462.9 -113.2,462.9 -110.9,462.9 C-108.5,462.9 -106.1,462.9 -103.7,462.9 C-101.3,462.9 -98.8,463.9 -96.4,462.9 C-94.0,462.0 -91.6,459.1 -89.2,457.2 C-86.8,455.3 -84.4,453.4 -82.0,451.5 C-79.6,449.6 -77.3,446.7 -74.9,445.7 C-72.6,444.8 -70.3,445.7 -68.0,445.7 C-65.6,445.7 -63.2,445.7 -60.7,445.7 C-58.3,445.7 -55.8,445.1 -53.3,445.7 C-50.9,446.2 -48.6,447.8 -46.2,448.8 C-43.8,449.9 -41.4,452.4 -39.0,452.0 C-36.7,451.6 -34.3,448.8 -31.9,446.4 C-29.5,444.0 -27.1,440.8 -24.7,437.6 C-22.4,434.3 -20.1,429.5 -17.7,426.9 C-15.3,424.2 -12.9,423.3 -10.6,421.5 C-8.2,419.7 -5.8,417.5 -3.4,416.2 C-1.0,414.9 1.4,413.9 3.8,413.7 C6.2,413.5 8.6,414.5 11.0,415.1 C13.4,415.6 15.8,416.4 18.2,417.1 C20.6,417.7 22.9,418.7 25.3,418.9 C27.7,419.1 30.0,418.6 32.4,418.3 C34.8,417.9 37.3,418.4 39.6,416.9 C42.0,415.5 44.4,411.8 46.7,409.5 C49.1,407.2 51.5,405.1 53.9,403.0 C56.3,400.8 58.7,397.5 61.1,396.4 C63.5,395.3 65.8,395.6 68.2,396.3 C70.6,397.0 73.0,399.2 75.4,400.6 C77.8,402.1 80.2,405.1 82.6,405.0 C85.0,404.9 87.4,402.3 89.7,399.9 C92.1,397.6 94.5,393.9 96.9,390.8 C99.3,387.6 101.7,382.5 104.0,381.0 C106.4,379.6 108.8,381.5 111.2,382.0 C113.6,382.4 116.0,383.8 118.3,383.9 C120.7,383.9 123.1,382.9 125.5,382.2 C127.9,381.5 130.3,380.4 132.7,379.5 C135.1,378.5 137.5,377.0 139.9,376.6 C142.2,376.3 144.6,377.6 147.0,377.4 C149.4,377.3 151.8,376.1 154.2,375.6 C156.6,375.1 158.9,374.3 161.3,374.2 C163.7,374.1 166.1,374.7 168.5,374.9 C170.9,375.1 173.2,375.0 175.6,375.5 C178.0,375.9 180.4,377.0 182.8,377.7 C185.2,378.3 187.6,379.1 189.9,379.5 C192.3,379.8 194.7,379.5 197.1,379.7 C199.5,380.0 201.9,381.8 204.3,380.9 C206.7,380.0 209.1,375.6 211.4,374.6 C213.8,373.5 216.2,375.6 218.6,374.4 C221.0,373.2 223.4,368.5 225.7,367.3 C228.1,366.0 230.5,367.0 232.9,366.9 C235.3,366.8 237.7,366.7 240.1,366.7 C242.5,366.7 244.8,366.9 247.2,367.0 C249.6,367.2 252.0,366.6 254.4,367.4 C256.8,368.1 259.2,371.3 261.6,371.6 C263.9,371.9 266.3,369.6 268.7,369.1 C271.1,368.5 273.5,370.1 275.9,368.5 C278.3,366.8 280.6,360.8 283.0,359.0 C285.4,357.2 287.8,358.0 290.2,357.6 C292.6,357.1 295.0,356.5 297.3,356.3 C299.7,356.1 302.1,355.7 304.5,356.3 C306.9,357.0 309.3,359.7 311.7,360.0 C314.1,360.3 316.4,358.8 318.8,358.1 C321.2,357.4 323.6,356.4 326.0,355.6 C328.4,354.8 330.8,353.7 333.1,353.2 C335.5,352.8 337.9,352.9 340.3,353.0 C342.7,353.0 345.8,353.6 347.5,353.6 C349.1,353.6 349.8,352.9 350.3,352.7 L350.3,370.1 C349.8,370.5 349.1,372.2 347.5,372.3 C345.8,372.4 342.7,370.5 340.3,370.8 C337.9,371.1 335.5,373.2 333.1,374.1 C330.8,375.0 328.4,375.3 326.0,376.3 C323.6,377.2 321.2,379.2 318.8,379.8 C316.4,380.4 314.1,380.3 311.7,379.8 C309.3,379.2 306.9,376.9 304.5,376.7 C302.1,376.5 299.7,378.0 297.3,378.5 C295.0,378.9 292.6,378.7 290.2,379.2 C287.8,379.8 285.4,380.1 283.0,381.8 C280.6,383.4 278.3,387.7 275.9,389.1 C273.5,390.4 271.1,389.9 268.7,390.1 C266.3,390.3 263.9,390.6 261.6,390.2 C259.2,389.9 256.8,387.9 254.4,387.8 C252.0,387.7 249.6,389.5 247.2,389.8 C244.8,390.1 242.5,389.4 240.1,389.5 C237.7,389.6 235.3,390.1 232.9,390.3 C230.5,390.5 228.1,388.1 225.7,390.6 C223.4,393.0 221.0,402.3 218.6,405.0 C216.2,407.6 213.8,405.8 211.4,406.5 C209.1,407.2 206.7,410.2 204.3,409.2 C201.9,408.1 199.5,402.2 197.1,400.2 C194.7,398.3 192.3,398.2 189.9,397.7 C187.6,397.2 185.2,397.5 182.8,397.3 C180.4,397.1 178.0,397.0 175.6,396.5 C173.2,395.9 170.9,395.0 168.5,394.0 C166.1,393.0 163.7,390.9 161.3,390.6 C158.9,390.3 156.6,391.5 154.2,391.9 C151.8,392.4 149.4,392.8 147.0,393.1 C144.6,393.4 142.2,394.1 139.9,394.0 C137.5,393.9 135.1,392.6 132.7,392.5 C130.3,392.5 127.9,393.2 125.5,393.6 C123.1,394.0 120.7,394.5 118.3,395.1 C116.0,395.7 113.6,395.8 111.2,397.2 C108.8,398.6 106.4,400.5 104.0,403.5 C101.7,406.4 99.3,411.2 96.9,414.7 C94.5,418.2 92.1,422.7 89.7,424.4 C87.4,426.1 85.0,426.0 82.6,424.9 C80.2,423.8 77.8,420.1 75.4,417.7 C73.0,415.3 70.6,411.9 68.2,410.6 C65.8,409.3 63.5,409.2 61.1,410.0 C58.7,410.8 56.3,413.7 53.9,415.6 C51.5,417.5 49.1,419.3 46.7,421.2 C44.4,423.2 42.0,425.9 39.6,427.2 C37.3,428.5 34.8,428.6 32.4,429.0 C30.0,429.4 27.7,429.7 25.3,429.5 C22.9,429.2 20.6,428.3 18.2,427.3 C15.8,426.4 13.4,424.7 11.0,423.7 C8.6,422.8 6.2,421.1 3.8,421.5 C1.4,422.0 -1.0,424.1 -3.4,426.4 C-5.8,428.7 -8.2,432.4 -10.6,435.4 C-12.9,438.5 -15.3,441.9 -17.7,444.5 C-20.1,447.1 -22.4,449.3 -24.7,451.1 C-27.1,452.8 -29.5,453.6 -31.9,455.0 C-34.3,456.4 -36.7,458.7 -39.0,459.5 C-41.4,460.4 -43.8,460.0 -46.2,460.2 C-48.6,460.4 -50.9,460.6 -53.3,460.8 C-55.8,461.0 -58.3,461.1 -60.7,461.3 C-63.2,461.5 -65.6,461.6 -68.0,461.8 C-70.3,461.9 -72.6,461.4 -74.9,462.3 C-77.3,463.2 -79.6,465.6 -82.0,467.2 C-84.4,468.9 -86.8,470.5 -89.2,472.2 C-91.6,473.8 -94.0,476.3 -96.4,477.1 C-98.8,477.9 -101.3,477.1 -103.7,477.1 C-106.1,477.1 -108.5,477.1 -110.9,477.1 C-113.2,477.1 -116.7,477.1 -117.9,477.1 Z" fill="#777" fill-opacity="0.15" stroke="none" clip-path="url(#sweep0250010)"/>
<path d="M-117.9,431.9 C-116.7,431.9 -113.2,431.9 -110.9,431.9 C-108.5,431.9 -106.1,431.9 -103.7,431.9 C-101.3,431.9 -98.8,431.7 -96.4,431.9 C-94.0,432.0 -91.6,432.4 -89.2,432.7 C-86.8,433.0 -84.4,433.2 -82.0,433.5 C-79.6,433.8 -77.3,432.6 -74.9,434.3 C-72.6,436.1 -70.3,440.8 -68.0,444.0 C-65.6,447.3 -63.2,450.5 -60.7,453.8 C-58.3,457.0 -55.8,462.3 -53.3,463.5 C-50.9,464.7 -48.6,461.8 -46.2,461.0 C-43.8,460.2 -41.4,461.1 -39.0,458.6 C-36.7,456.1 -34.3,449.8 -31.9,446.0 C-29.5,442.2 -27.1,439.1 -24.7,435.9 C-22.4,432.7 -20.1,428.2 -17.7,426.6 C-15.3,425.1 -12.9,426.6 -10.6,426.6 C-8.2,426.6 -5.8,426.7 -3.4,426.6 C-1.0,426.4 1.4,425.9 3.8,425.8 C6.2,425.6 8.6,426.2 11.0,425.8 C13.4,425.3 15.8,424.1 18.2,423.2 C20.6,422.2 22.9,421.8 25.3,419.9 C27.7,418.1 30.0,414.7 32.4,412.1 C34.8,409.4 37.3,407.0 39.6,404.0 C42.0,401.0 44.4,396.1 46.7,393.8 C49.1,391.5 51.5,390.1 53.9,390.2 C56.3,390.2 58.7,392.1 61.1,394.1 C63.5,396.1 65.8,400.7 68.2,402.1 C70.6,403.5 73.0,404.0 75.4,402.5 C77.8,401.1 80.2,396.9 82.6,393.6 C85.0,390.2 87.4,384.5 89.7,382.2 C92.1,379.9 94.5,380.3 96.9,379.7 C99.3,379.1 101.7,379.1 104.0,378.6 C106.4,378.1 108.8,377.5 111.2,376.8 C113.6,376.1 116.0,374.7 118.3,374.4 C120.7,374.2 123.1,375.2 125.5,375.0 C127.9,374.9 130.3,374.5 132.7,373.5 C135.1,372.4 137.5,370.8 139.9,368.8 C142.2,366.7 144.6,362.7 147.0,361.1 C149.4,359.5 151.8,359.3 154.2,359.3 C156.6,359.2 158.9,360.2 161.3,361.0 C163.7,361.7 166.1,362.9 168.5,363.8 C170.9,364.8 173.2,366.1 175.6,366.7 C178.0,367.3 180.4,367.7 182.8,367.5 C185.2,367.3 187.6,366.7 189.9,365.5 C192.3,364.3 194.7,361.7 197.1,360.1 C199.5,358.6 201.9,357.0 204.3,356.1 C206.7,355.2 209.1,354.8 211.4,354.9 C213.8,355.0 216.2,357.1 218.6,356.9 C221.0,356.6 223.4,353.8 225.7,353.3 C228.1,352.7 230.5,353.7 232.9,353.5 C235.3,353.3 237.7,352.2 240.1,351.8 C242.5,351.5 244.8,351.8 247.2,351.4 C249.6,350.9 252.0,349.9 254.4,349.1 C256.8,348.3 259.2,346.3 261.6,346.5 C263.9,346.6 266.3,349.1 268.7,350.0 C271.1,350.9 273.5,351.8 275.9,351.7 C278.3,351.5 280.6,350.6 283.0,349.1 C285.4,347.6 287.8,344.9 290.2,342.8 C292.6,340.8 295.0,338.4 297.3,337.1 C299.7,335.7 302.1,335.2 304.5,335.0 C306.9,334.7 309.3,335.6 311.7,335.4 C314.1,335.3 316.4,334.3 318.8,334.1 C321.2,333.9 323.6,334.7 326.0,334.1 C328.4,333.5 330.8,331.1 333.1,330.6 C335.5,330.0 337.9,330.8 340.3,330.9 C342.7,331.0 345.1,331.0 347.5,331.0 C349.8,330.9 352.2,330.8 354.6,330.5 C357.0,330.2 359.4,329.6 361.8,329.1 C364.2,328.7 366.6,327.9 368.9,327.8 C371.3,327.7 373.7,328.4 376.1,328.5 C378.5,328.5 380.9,328.5 383.3,328.2 C385.6,327.9 388.0,327.2 390.4,326.8 C392.8,326.5 395.2,325.8 397.6,326.0 C400.0,326.2 402.4,327.5 404.7,328.1 C407.1,328.7 409.5,329.7 411.9,329.6 C414.3,329.6 416.7,328.6 419.1,327.7 C421.4,326.9 423.8,324.9 426.2,324.4 C428.6,323.9 431.0,324.3 433.4,324.8 C435.8,325.3 438.4,326.5 440.5,327.3 C442.7,328.0 445.5,329.0 446.5,329.4 L446.5,350.6 C445.5,349.7 442.7,346.9 440.5,345.4 C438.4,343.9 435.8,342.1 433.4,341.8 C431.0,341.4 428.6,342.3 426.2,343.3 C423.8,344.4 421.4,346.6 419.1,348.1 C416.7,349.7 414.3,352.6 411.9,352.7 C409.5,352.8 407.1,349.3 404.7,348.8 C402.4,348.2 400.0,348.7 397.6,349.3 C395.2,349.9 392.8,351.7 390.4,352.4 C388.0,353.2 385.6,353.5 383.3,353.8 C380.9,354.1 378.5,354.6 376.1,354.3 C373.7,353.9 371.3,351.0 368.9,351.6 C366.6,352.2 364.2,356.7 361.8,358.1 C359.4,359.4 357.0,358.8 354.6,359.7 C352.2,360.7 349.8,363.4 347.5,363.8 C345.1,364.3 342.7,362.4 340.3,362.6 C337.9,362.8 335.5,363.9 333.1,365.0 C330.8,366.1 328.4,368.0 326.0,369.3 C323.6,370.5 321.2,370.9 318.8,372.4 C316.4,374.0 314.1,378.5 311.7,378.7 C309.3,379.0 306.9,375.5 304.5,374.0 C302.1,372.5 299.7,370.9 297.3,369.7 C295.0,368.5 292.6,366.2 290.2,366.7 C287.8,367.2 285.4,370.2 283.0,372.8 C280.6,375.4 278.3,380.8 275.9,382.4 C273.5,384.0 271.1,383.9 268.7,382.6 C266.3,381.4 263.9,377.5 261.6,375.0 C259.2,372.5 256.8,368.8 254.4,367.7 C252.0,366.7 249.6,367.4 247.2,368.6 C244.8,369.7 242.5,372.5 240.1,374.7 C237.7,377.0 235.3,380.0 232.9,382.2 C230.5,384.5 228.1,387.0 225.7,388.3 C223.4,389.6 221.0,390.5 218.6,390.0 C216.2,389.4 213.8,386.2 211.4,385.1 C209.1,383.9 206.7,382.9 204.3,383.3 C201.9,383.7 199.5,385.6 197.1,387.5 C194.7,389.3 192.3,393.3 189.9,394.5 C187.6,395.7 185.2,394.7 182.8,394.7 C180.4,394.6 178.0,395.0 175.6,394.4 C173.2,393.8 170.9,392.2 168.5,391.1 C166.1,390.0 163.7,389.3 161.3,387.6 C158.9,385.9 156.6,381.6 154.2,380.9 C151.8,380.1 149.4,381.8 147.0,383.0 C144.6,384.3 142.2,387.0 139.9,388.6 C137.5,390.2 135.1,391.9 132.7,392.6 C130.3,393.2 127.9,392.4 125.5,392.5 C123.1,392.6 120.7,391.5 118.3,393.2 C116.0,394.8 113.6,400.3 111.2,402.5 C108.8,404.7 106.4,405.0 104.0,406.3 C101.7,407.6 99.3,409.3 96.9,410.3 C94.5,411.3 92.1,411.2 89.7,412.6 C87.4,413.9 85.0,417.3 82.6,418.4 C80.2,419.5 77.8,419.6 75.4,419.2 C73.0,418.8 70.6,417.2 68.2,416.0 C65.8,414.8 63.5,412.5 61.1,411.9 C58.7,411.2 56.3,411.8 53.9,412.0 C51.5,412.3 49.1,412.2 46.7,413.6 C44.4,414.9 42.0,418.0 39.6,420.3 C37.3,422.5 34.8,424.4 32.4,427.2 C30.0,430.0 27.7,434.5 25.3,437.2 C22.9,439.9 20.6,441.7 18.2,443.5 C15.8,445.3 13.4,447.2 11.0,447.9 C8.6,448.6 6.2,447.3 3.8,447.9 C1.4,448.5 -1.0,450.6 -3.4,451.5 C-5.8,452.4 -8.2,452.8 -10.6,453.4 C-12.9,454.0 -15.3,453.7 -17.7,455.3 C-20.1,456.9 -22.4,460.3 -24.7,463.2 C-27.1,466.1 -29.5,469.3 -31.9,472.8 C-34.3,476.2 -36.7,481.7 -39.0,483.7 C-41.4,485.8 -43.8,484.6 -46.2,485.1 C-48.6,485.6 -50.9,487.5 -53.3,486.5 C-55.8,485.5 -58.3,481.5 -60.7,479.0 C-63.2,476.5 -65.6,474.0 -68.0,471.6 C-70.3,469.1 -72.6,465.7 -74.9,464.1 C-77.3,462.5 -79.6,462.5 -82.0,461.8 C-84.4,461.0 -86.8,460.2 -89.2,459.4 C-91.6,458.6 -94.0,457.5 -96.4,457.1 C-98.8,456.7 -101.3,457.1 -103.7,457.1 C-106.1,457.1 -108.5,457.1 -110.9,457.1 C-113.2,457.1 -116.7,457.1 -117.9,457.1 Z" fill="#1a6e77" fill-opacity="0.15" stroke="none" clip-path="url(#sweep0250010)"/>
<path d="M-117.9,470.0 C-116.7,470.0 -113.2,470.0 -110.9,470.0 C-108.5,470.0 -106.1,470.0 -103.7,470.0 C-101.3,470.0 -98.8,470.9 -96.4,470.0 C-94.0,469.1 -91.6,466.5 -89.2,464.7 C-86.8,462.9 -84.4,461.1 -82.0,459.3 C-79.6,457.6 -77.3,454.9 -74.9,454.0 C-72.6,453.1 -70.3,453.8 -68.0,453.7 C-65.6,453.7 -63.2,453.6 -60.7,453.5 C-58.3,453.4 -55.8,453.1 -53.3,453.2 C-50.9,453.4 -48.6,454.1 -46.2,454.5 C-43.8,454.9 -41.4,456.4 -39.0,455.8 C-36.7,455.1 -34.3,452.6 -31.9,450.7 C-29.5,448.8 -27.1,446.8 -24.7,444.3 C-22.4,441.8 -20.1,438.3 -17.7,435.7 C-15.3,433.0 -12.9,430.9 -10.6,428.5 C-8.2,426.1 -5.8,423.1 -3.4,421.3 C-1.0,419.5 1.4,417.9 3.8,417.6 C6.2,417.3 8.6,418.6 11.0,419.4 C13.4,420.2 15.8,421.4 18.2,422.2 C20.6,423.0 22.9,423.9 25.3,424.2 C27.7,424.4 30.0,424.0 32.4,423.6 C34.8,423.3 37.3,423.4 39.6,422.1 C42.0,420.7 44.4,417.5 46.7,415.4 C49.1,413.2 51.5,411.3 53.9,409.3 C56.3,407.3 58.7,404.2 61.1,403.2 C63.5,402.2 65.8,402.4 68.2,403.4 C70.6,404.4 73.0,407.3 75.4,409.2 C77.8,411.1 80.2,414.4 82.6,414.9 C85.0,415.4 87.4,414.2 89.7,412.2 C92.1,410.1 94.5,406.1 96.9,402.8 C99.3,399.4 101.7,394.4 104.0,392.2 C106.4,390.1 108.8,390.0 111.2,389.6 C113.6,389.1 116.0,389.8 118.3,389.5 C120.7,389.2 123.1,388.5 125.5,387.9 C127.9,387.3 130.3,386.4 132.7,386.0 C135.1,385.6 137.5,385.4 139.9,385.3 C142.2,385.2 144.6,385.5 147.0,385.3 C149.4,385.0 151.8,384.2 154.2,383.8 C156.6,383.3 158.9,382.3 161.3,382.4 C163.7,382.5 166.1,383.8 168.5,384.4 C170.9,385.0 173.2,385.5 175.6,386.0 C178.0,386.5 180.4,387.0 182.8,387.5 C185.2,387.9 187.6,388.2 189.9,388.6 C192.3,389.0 194.7,388.9 197.1,390.0 C199.5,391.1 201.9,394.9 204.3,395.0 C206.7,395.1 209.1,391.4 211.4,390.5 C213.8,389.6 216.2,391.6 218.6,389.7 C221.0,387.7 223.4,380.8 225.7,378.9 C228.1,377.1 230.5,378.8 232.9,378.6 C235.3,378.5 237.7,378.1 240.1,378.1 C242.5,378.1 244.8,378.5 247.2,378.4 C249.6,378.3 252.0,377.2 254.4,377.6 C256.8,378.0 259.2,380.6 261.6,380.9 C263.9,381.3 266.3,379.9 268.7,379.6 C271.1,379.2 273.5,380.3 275.9,378.8 C278.3,377.2 280.6,372.1 283.0,370.4 C285.4,368.7 287.8,368.9 290.2,368.4 C292.6,367.9 295.0,367.7 297.3,367.4 C299.7,367.1 302.1,366.1 304.5,366.5 C306.9,366.9 309.3,369.5 311.7,369.9 C314.1,370.3 316.4,369.6 318.8,368.9 C321.2,368.3 323.6,366.8 326.0,365.9 C328.4,365.1 330.8,364.4 333.1,363.7 C335.5,363.0 337.9,362.0 340.3,361.9 C342.7,361.8 345.8,363.0 347.5,362.9 C349.1,362.9 349.8,361.7 350.3,361.4" fill="none" stroke="#777" stroke-width="2.5" clip-path="url(#sweep0250010)"/>
<path d="M-117.9,444.5 C-116.7,444.5 -113.2,444.5 -110.9,444.5 C-108.5,444.5 -106.1,444.5 -103.7,444.5 C-101.3,444.5 -98.8,444.2 -96.4,444.5 C-94.0,444.7 -91.6,445.5 -89.2,446.0 C-86.8,446.6 -84.4,447.1 -82.0,447.6 C-79.6,448.2 -77.3,447.5 -74.9,449.2 C-72.6,450.9 -70.3,454.9 -68.0,457.8 C-65.6,460.7 -63.2,463.5 -60.7,466.4 C-58.3,469.2 -55.8,473.9 -53.3,475.0 C-50.9,476.1 -48.6,473.7 -46.2,473.1 C-43.8,472.4 -41.4,473.4 -39.0,471.2 C-36.7,468.9 -34.3,463.0 -31.9,459.4 C-29.5,455.8 -27.1,452.6 -24.7,449.5 C-22.4,446.5 -20.1,442.5 -17.7,441.0 C-15.3,439.4 -12.9,440.3 -10.6,440.0 C-8.2,439.7 -5.8,439.6 -3.4,439.1 C-1.0,438.5 1.4,437.2 3.8,436.8 C6.2,436.5 8.6,437.4 11.0,436.8 C13.4,436.2 15.8,434.7 18.2,433.3 C20.6,432.0 22.9,430.8 25.3,428.6 C27.7,426.3 30.0,422.4 32.4,419.7 C34.8,416.9 37.3,414.8 39.6,412.1 C42.0,409.5 44.4,405.5 46.7,403.7 C49.1,401.9 51.5,401.2 53.9,401.1 C56.3,401.0 58.7,401.7 61.1,403.0 C63.5,404.3 65.8,407.7 68.2,409.1 C70.6,410.4 73.0,411.4 75.4,410.9 C77.8,410.3 80.2,408.2 82.6,406.0 C85.0,403.7 87.4,399.2 89.7,397.4 C92.1,395.6 94.5,395.8 96.9,395.0 C99.3,394.2 101.7,393.4 104.0,392.5 C106.4,391.6 108.8,391.1 111.2,389.6 C113.6,388.2 116.0,384.8 118.3,383.8 C120.7,382.8 123.1,383.9 125.5,383.8 C127.9,383.6 130.3,383.9 132.7,383.0 C135.1,382.2 137.5,380.5 139.9,378.7 C142.2,376.9 144.6,373.5 147.0,372.1 C149.4,370.6 151.8,369.7 154.2,370.1 C156.6,370.4 158.9,373.0 161.3,374.3 C163.7,375.5 166.1,376.4 168.5,377.4 C170.9,378.5 173.2,379.9 175.6,380.5 C178.0,381.1 180.4,381.2 182.8,381.1 C185.2,381.0 187.6,381.2 189.9,380.0 C192.3,378.8 194.7,375.5 197.1,373.8 C199.5,372.1 201.9,370.3 204.3,369.7 C206.7,369.1 209.1,369.4 211.4,370.0 C213.8,370.6 216.2,373.3 218.6,373.4 C221.0,373.5 223.4,371.7 225.7,370.8 C228.1,369.9 230.5,369.1 232.9,367.9 C235.3,366.6 237.7,364.6 240.1,363.3 C242.5,362.0 244.8,360.8 247.2,360.0 C249.6,359.2 252.0,358.3 254.4,358.4 C256.8,358.5 259.2,359.4 261.6,360.7 C263.9,362.0 266.3,365.3 268.7,366.3 C271.1,367.4 273.5,367.9 275.9,367.0 C278.3,366.1 280.6,363.0 283.0,361.0 C285.4,358.9 287.8,356.0 290.2,354.8 C292.6,353.5 295.0,353.4 297.3,353.4 C299.7,353.3 302.1,353.9 304.5,354.5 C306.9,355.1 309.3,357.3 311.7,357.1 C314.1,356.9 316.4,354.2 318.8,353.3 C321.2,352.4 323.6,352.6 326.0,351.7 C328.4,350.8 330.8,348.6 333.1,347.8 C335.5,347.0 337.9,346.8 340.3,346.8 C342.7,346.7 345.1,347.7 347.5,347.4 C349.8,347.1 352.2,345.7 354.6,345.1 C357.0,344.5 359.4,344.5 361.8,343.6 C364.2,342.7 366.6,340.1 368.9,339.7 C371.3,339.3 373.7,341.1 376.1,341.4 C378.5,341.6 380.9,341.3 383.3,341.0 C385.6,340.7 388.0,340.2 390.4,339.6 C392.8,339.1 395.2,337.8 397.6,337.6 C400.0,337.4 402.4,337.8 404.7,338.4 C407.1,339.0 409.5,341.3 411.9,341.2 C414.3,341.1 416.7,339.1 419.1,337.9 C421.4,336.7 423.8,334.6 426.2,333.9 C428.6,333.1 431.0,332.9 433.4,333.3 C435.8,333.7 438.4,335.2 440.5,336.3 C442.7,337.5 445.5,339.4 446.5,340.0" fill="none" stroke="#1a6e77" stroke-width="2.5" clip-path="url(#sweep0250010)"/>
<path d="M 350.3,355.4 L 356.3,361.4 L 350.3,367.4 L 344.3,361.4 Z" fill="#ded5bd" stroke="#777" stroke-width="2"><title>baseline: mean finish 3k, train 0.64</title></path>
<path d="M 446.5,334.0 L 452.5,340.0 L 446.5,346.0 L 440.5,340.0 Z" fill="#ded5bd" stroke="#1a6e77" stroke-width="2"><title>elicited: mean finish 9.9k, train 0.78</title></path>
<text x="728" y="264" text-anchor="middle" font-size="14.5" fill="#333" font-weight="700">Pope</text>
<line x1="532" y1="458.0" x2="924" y2="458.0" stroke="#333" stroke-opacity="0.10"/>
<text x="524" y="462.0" text-anchor="end" font-size="13" fill="#333">0.00</text>
<line x1="532" y1="420.1" x2="924" y2="420.1" stroke="#333" stroke-opacity="0.10"/>
<text x="524" y="424.1" text-anchor="end" font-size="13" fill="#333">0.25</text>
<line x1="532" y1="382.2" x2="924" y2="382.2" stroke="#333" stroke-opacity="0.10"/>
<text x="524" y="386.2" text-anchor="end" font-size="13" fill="#333">0.50</text>
<line x1="532" y1="344.2" x2="924" y2="344.2" stroke="#333" stroke-opacity="0.10"/>
<text x="524" y="348.2" text-anchor="end" font-size="13" fill="#333">0.75</text>
<line x1="532" y1="306.3" x2="924" y2="306.3" stroke="#333" stroke-opacity="0.10"/>
<text x="524" y="310.3" text-anchor="end" font-size="13" fill="#333">1.00</text>
<line x1="540.6" y1="276" x2="540.6" y2="458" stroke="#333" stroke-opacity="0.1"/>
<text x="540.6" y="476" text-anchor="middle" font-size="13" fill="#333">100</text>
<line x1="597.4" y1="276" x2="597.4" y2="458" stroke="#333" stroke-opacity="0.1"/>
<text x="597.4" y="476" text-anchor="middle" font-size="13" fill="#333">200</text>
<line x1="672.4" y1="276" x2="672.4" y2="458" stroke="#333" stroke-opacity="0.04"/>
<line x1="729.2" y1="276" x2="729.2" y2="458" stroke="#333" stroke-opacity="0.1"/>
<text x="729.2" y="476" text-anchor="middle" font-size="13" fill="#333">1k</text>
<line x1="785.9" y1="276" x2="785.9" y2="458" stroke="#333" stroke-opacity="0.1"/>
<text x="785.9" y="476" text-anchor="middle" font-size="13" fill="#333">2k</text>
<line x1="860.9" y1="276" x2="860.9" y2="458" stroke="#333" stroke-opacity="0.04"/>
<line x1="917.7" y1="276" x2="917.7" y2="458" stroke="#333" stroke-opacity="0.10"/>
<text x="917.7" y="476" text-anchor="middle" font-size="13" fill="#333">10k</text>
<line x1="532" y1="276" x2="532" y2="458" stroke="#333" stroke-width="1.5"/>
<line x1="532" y1="458" x2="924" y2="458" stroke="#333" stroke-width="1.5"/>
<text x="728" y="494" text-anchor="middle" font-size="13.5" fill="#333">labels used (log scale)</text>
<text x="483" y="367" text-anchor="middle" font-size="13.5" fill="#333" transform="rotate(-90 483 367)">latest train score</text>
<g><line x1="532" y1="352.0" x2="924" y2="352.0" stroke="#777" stroke-width="1.4" stroke-dasharray="6 5" stroke-opacity="0.75"/><text x="920.0" y="348.0" text-anchor="end" font-size="11.5" fill="#777">eval 0.70</text></g>
<g><line x1="532" y1="326.0" x2="924" y2="326.0" stroke="#1a6e77" stroke-width="1.4" stroke-dasharray="6 5" stroke-opacity="0.75"/><text x="920.0" y="322.0" text-anchor="end" font-size="11.5" fill="#1a6e77">eval 0.87</text></g>
<clipPath id="sweep470250010"><rect x="530" y="274" width="396" height="186"/></clipPath>
<path d="M352.1,446.2 C353.3,446.2 356.8,446.2 359.1,446.2 C361.5,446.2 363.9,446.2 366.3,446.2 C368.7,446.2 371.2,444.4 373.6,446.2 C376.0,448.0 378.4,453.3 380.8,456.9 C383.2,460.4 385.6,464.0 388.0,467.5 C390.4,471.1 392.7,476.8 395.1,478.2 C397.4,479.5 399.7,476.4 402.0,475.5 C404.4,474.7 406.8,473.8 409.3,472.9 C411.7,472.1 414.2,472.4 416.7,470.3 C419.1,468.3 421.4,464.0 423.8,460.8 C426.2,457.6 428.6,454.9 431.0,451.2 C433.3,447.6 435.7,441.5 438.1,439.0 C440.5,436.5 442.9,437.8 445.3,436.2 C447.6,434.7 449.9,431.6 452.3,429.8 C454.7,428.1 457.1,427.1 459.4,425.7 C461.8,424.4 464.2,422.4 466.6,421.7 C469.0,420.9 471.4,421.2 473.8,421.2 C476.2,421.1 478.6,421.4 481.0,421.3 C483.4,421.3 485.8,421.2 488.2,421.0 C490.6,420.7 492.9,419.9 495.3,419.7 C497.7,419.5 500.0,419.9 502.4,419.6 C504.8,419.4 507.3,419.6 509.6,418.1 C512.0,416.5 514.4,411.6 516.7,410.4 C519.1,409.3 521.5,410.4 523.9,411.0 C526.3,411.6 528.7,412.9 531.1,414.2 C533.5,415.5 535.8,418.6 538.2,418.7 C540.6,418.9 543.0,418.0 545.4,415.0 C547.8,411.9 550.2,403.5 552.6,400.5 C555.0,397.5 557.4,397.9 559.7,397.0 C562.1,396.1 564.5,394.5 566.9,394.8 C569.3,395.1 571.7,397.3 574.0,398.7 C576.4,400.1 578.8,403.4 581.2,403.2 C583.6,403.1 586.0,397.2 588.3,397.8 C590.7,398.4 593.1,406.1 595.5,406.7 C597.9,407.3 600.3,401.7 602.7,401.3 C605.1,401.0 607.5,406.1 609.9,404.7 C612.2,403.4 614.6,395.3 617.0,393.2 C619.4,391.1 621.8,392.7 624.2,392.1 C626.6,391.6 628.9,390.4 631.3,389.9 C633.7,389.4 636.1,390.0 638.5,389.3 C640.9,388.6 643.2,386.6 645.6,385.6 C648.0,384.6 650.4,383.5 652.8,383.2 C655.2,382.9 657.6,384.4 659.9,383.9 C662.3,383.4 664.7,381.4 667.1,380.3 C669.5,379.3 671.9,379.2 674.3,377.5 C676.7,375.9 679.1,371.6 681.4,370.4 C683.8,369.1 686.2,370.6 688.6,370.0 C691.0,369.3 693.4,366.5 695.7,366.5 C698.1,366.6 700.5,369.4 702.9,370.2 C705.3,371.1 707.7,371.4 710.1,371.8 C712.5,372.2 714.8,372.8 717.2,372.4 C719.6,372.1 722.0,370.2 724.4,369.8 C726.8,369.5 729.2,371.2 731.6,370.1 C733.9,369.1 736.3,365.9 738.7,363.5 C741.1,361.2 743.5,358.9 745.9,355.9 C748.3,352.9 750.6,347.4 753.0,345.7 C755.4,344.0 757.8,345.4 760.2,345.8 C762.6,346.1 765.0,347.8 767.3,347.8 C769.7,347.9 772.1,346.6 774.5,346.1 C776.9,345.7 779.3,345.8 781.7,345.1 C784.1,344.3 786.4,342.1 788.8,341.6 C791.2,341.1 793.6,342.3 796.0,342.0 C798.4,341.7 801.9,340.3 803.1,339.9 C804.4,339.5 803.5,339.6 803.6,339.6 L803.6,369.6 C803.5,369.1 804.4,366.6 803.1,366.6 C801.9,366.6 798.4,369.5 796.0,369.7 C793.6,369.9 791.2,367.6 788.8,367.7 C786.4,367.9 784.1,370.2 781.7,370.5 C779.3,370.8 776.9,369.0 774.5,369.7 C772.1,370.4 769.7,373.6 767.3,374.6 C765.0,375.7 762.6,375.6 760.2,375.8 C757.8,376.0 755.4,374.9 753.0,375.9 C750.6,376.9 748.3,379.7 745.9,381.9 C743.5,384.1 741.1,387.2 738.7,389.3 C736.3,391.4 733.9,392.4 731.6,394.5 C729.2,396.5 726.8,399.6 724.4,401.3 C722.0,403.1 719.6,403.7 717.2,405.1 C714.8,406.6 712.5,409.7 710.1,409.9 C707.7,410.2 705.3,407.1 702.9,406.5 C700.5,405.9 698.1,406.3 695.7,406.6 C693.4,406.9 691.0,407.9 688.6,408.4 C686.2,409.0 683.8,409.7 681.4,410.1 C679.1,410.4 676.7,410.5 674.3,410.5 C671.9,410.5 669.5,410.3 667.1,410.0 C664.7,409.8 662.3,408.9 659.9,408.9 C657.6,408.9 655.2,409.4 652.8,410.0 C650.4,410.5 648.0,410.2 645.6,412.0 C643.2,413.9 640.9,418.3 638.5,420.9 C636.1,423.5 633.7,425.2 631.3,427.4 C628.9,429.7 626.6,433.1 624.2,434.2 C621.8,435.3 619.4,433.8 617.0,433.9 C614.6,434.1 612.2,435.4 609.9,434.9 C607.5,434.5 605.1,431.4 602.7,431.3 C600.3,431.3 597.9,433.8 595.5,434.5 C593.1,435.2 590.7,434.5 588.3,435.7 C586.0,436.9 583.6,440.7 581.2,441.6 C578.8,442.5 576.4,441.4 574.0,441.2 C571.7,441.0 569.3,440.3 566.9,440.3 C564.5,440.3 562.1,440.7 559.7,441.2 C557.4,441.7 555.0,441.7 552.6,443.5 C550.2,445.3 547.8,450.3 545.4,452.0 C543.0,453.8 540.6,454.3 538.2,454.0 C535.8,453.7 533.5,451.7 531.1,450.3 C528.7,448.9 526.3,446.6 523.9,445.6 C521.5,444.6 519.1,444.0 516.7,444.2 C514.4,444.5 512.0,446.5 509.6,447.1 C507.3,447.7 504.8,447.8 502.4,447.9 C500.0,448.1 497.7,447.9 495.3,447.7 C492.9,447.6 490.6,447.4 488.2,447.1 C485.8,446.8 483.4,446.4 481.0,446.0 C478.6,445.6 476.2,444.7 473.8,444.8 C471.4,444.8 469.0,445.1 466.6,446.4 C464.2,447.7 461.8,450.6 459.4,452.7 C457.1,454.8 454.7,456.9 452.3,459.0 C449.9,461.0 447.6,463.7 445.3,465.0 C442.9,466.2 440.5,464.3 438.1,466.4 C435.7,468.5 433.3,474.1 431.0,477.6 C428.6,481.1 426.2,484.2 423.8,487.4 C421.4,490.7 419.1,495.6 416.7,497.3 C414.2,498.9 411.7,497.4 409.3,497.4 C406.8,497.5 404.4,497.5 402.0,497.6 C399.7,497.6 397.4,499.3 395.1,497.7 C392.7,496.2 390.4,491.5 388.0,488.3 C385.6,485.2 383.2,482.0 380.8,478.9 C378.4,475.8 376.0,471.1 373.6,469.5 C371.2,467.9 368.7,469.5 366.3,469.5 C363.9,469.5 361.5,469.5 359.1,469.5 C356.8,469.5 353.3,469.5 352.1,469.5 Z" fill="#777" fill-opacity="0.15" stroke="none" clip-path="url(#sweep470250010)"/>
<path d="M352.1,444.1 C353.3,444.1 356.8,444.1 359.1,444.1 C361.5,444.1 363.9,444.1 366.3,444.1 C368.7,444.1 371.2,443.7 373.6,444.1 C376.0,444.4 378.4,445.4 380.8,446.1 C383.2,446.8 385.6,447.4 388.0,448.1 C390.4,448.8 392.7,450.6 395.1,450.1 C397.4,449.6 399.7,446.9 402.0,445.3 C404.4,443.7 406.8,442.1 409.3,440.5 C411.7,438.8 414.2,436.4 416.7,435.6 C419.1,434.8 421.4,435.6 423.8,435.6 C426.2,435.6 428.6,434.7 431.0,435.6 C433.3,436.6 435.7,439.4 438.1,441.4 C440.5,443.3 442.9,445.2 445.3,447.1 C447.6,449.0 449.9,452.9 452.3,452.8 C454.7,452.7 457.1,448.5 459.4,446.4 C461.8,444.2 464.2,442.1 466.6,440.0 C469.0,437.8 471.4,435.3 473.8,433.5 C476.2,431.8 478.6,430.7 481.0,429.3 C483.4,427.8 485.8,426.8 488.2,425.0 C490.6,423.2 492.9,419.7 495.3,418.3 C497.7,416.9 500.0,416.4 502.4,416.6 C504.8,416.9 507.3,419.2 509.6,419.6 C512.0,419.9 514.4,419.1 516.7,418.9 C519.1,418.7 521.5,419.1 523.9,418.4 C526.3,417.7 528.7,415.2 531.1,414.8 C533.5,414.4 535.8,414.9 538.2,416.0 C540.6,417.0 543.0,419.2 545.4,421.1 C547.8,423.0 550.2,427.6 552.6,427.6 C555.0,427.5 557.4,424.3 559.7,421.0 C562.1,417.6 564.5,412.1 566.9,407.5 C569.3,402.9 571.7,395.7 574.0,393.4 C576.4,391.1 578.8,392.6 581.2,393.5 C583.6,394.3 586.0,397.2 588.3,398.3 C590.7,399.3 593.1,399.1 595.5,399.9 C597.9,400.6 600.3,402.1 602.7,402.6 C605.1,403.1 607.5,403.4 609.9,402.9 C612.2,402.4 614.6,401.3 617.0,399.5 C619.4,397.7 621.8,394.0 624.2,392.1 C626.6,390.2 628.9,388.5 631.3,388.3 C633.7,388.1 636.1,389.8 638.5,391.0 C640.9,392.1 643.2,394.4 645.6,395.1 C648.0,395.8 650.4,395.9 652.8,395.1 C655.2,394.4 657.6,392.2 659.9,390.6 C662.3,388.9 664.7,387.0 667.1,385.1 C669.5,383.1 671.9,380.1 674.3,378.7 C676.7,377.2 679.1,377.3 681.4,376.4 C683.8,375.5 686.2,373.7 688.6,373.3 C691.0,373.0 693.4,375.0 695.7,374.1 C698.1,373.1 700.5,368.3 702.9,367.6 C705.3,366.9 707.7,370.4 710.1,369.9 C712.5,369.3 714.8,364.4 717.2,364.3 C719.6,364.2 722.0,368.5 724.4,369.1 C726.8,369.7 729.2,367.4 731.6,368.0 C733.9,368.5 736.3,372.8 738.7,372.4 C741.1,371.9 743.5,367.1 745.9,365.3 C748.3,363.5 750.6,363.5 753.0,361.7 C755.4,359.9 757.8,355.1 760.2,354.5 C762.6,354.0 765.0,357.3 767.3,358.5 C769.7,359.6 772.1,360.5 774.5,361.5 C776.9,362.5 779.3,365.2 781.7,364.6 C784.1,363.9 786.4,359.0 788.8,357.4 C791.2,355.8 793.6,356.1 796.0,354.9 C798.4,353.8 800.8,350.8 803.1,350.4 C805.5,350.1 807.9,352.5 810.3,352.9 C812.7,353.3 815.1,353.6 817.5,353.0 C819.8,352.5 822.2,351.5 824.6,349.6 C827.0,347.7 829.4,344.7 831.8,341.6 C834.2,338.5 836.6,332.5 838.9,331.0 C841.3,329.5 843.7,331.1 846.1,332.5 C848.5,333.9 850.9,338.7 853.3,339.2 C855.6,339.7 858.0,336.3 860.4,335.4 C862.8,334.6 865.2,334.9 867.6,334.1 C870.0,333.4 872.4,331.2 874.7,331.1 C877.1,331.0 879.5,333.8 881.9,333.6 C884.3,333.4 886.7,330.6 889.1,329.9 C891.4,329.1 893.8,327.3 896.2,328.9 C898.6,330.6 901.0,336.1 903.4,339.8 C905.8,343.4 908.5,347.6 910.5,350.8 C912.6,354.1 914.9,357.8 915.7,359.2 L915.7,415.7 C914.9,414.1 912.6,411.4 910.5,405.8 C908.5,400.1 905.8,387.3 903.4,381.7 C901.0,376.0 898.6,375.4 896.2,371.8 C893.8,368.2 891.4,361.6 889.1,360.0 C886.7,358.5 884.3,365.2 881.9,362.6 C879.5,359.9 877.1,347.0 874.7,344.1 C872.4,341.2 870.0,344.8 867.6,345.4 C865.2,346.1 862.8,346.9 860.4,348.0 C858.0,349.0 855.6,351.2 853.3,351.5 C850.9,351.8 848.5,350.4 846.1,349.7 C843.7,349.1 841.3,346.3 838.9,347.4 C836.6,348.5 834.2,354.2 831.8,356.3 C829.4,358.4 827.0,357.4 824.6,359.9 C822.2,362.4 819.8,369.0 817.5,371.6 C815.1,374.1 812.7,374.8 810.3,375.3 C807.9,375.9 805.5,375.4 803.1,375.1 C800.8,374.7 798.4,373.1 796.0,373.3 C793.6,373.6 791.2,374.5 788.8,376.5 C786.4,378.5 784.1,385.0 781.7,385.3 C779.3,385.5 776.9,377.7 774.5,378.1 C772.1,378.5 769.7,387.3 767.3,387.8 C765.0,388.2 762.6,381.1 760.2,380.8 C757.8,380.5 755.4,387.4 753.0,385.8 C750.6,384.2 748.3,371.5 745.9,371.5 C743.5,371.4 741.1,383.8 738.7,385.6 C736.3,387.4 733.9,381.8 731.6,382.3 C729.2,382.8 726.8,389.5 724.4,388.5 C722.0,387.4 719.6,376.7 717.2,376.0 C714.8,375.2 712.5,383.1 710.1,384.1 C707.7,385.1 705.3,380.1 702.9,381.9 C700.5,383.6 698.1,391.9 695.7,394.5 C693.4,397.2 691.0,396.6 688.6,397.6 C686.2,398.6 683.8,400.7 681.4,400.6 C679.1,400.5 676.7,397.4 674.3,397.1 C671.9,396.8 669.5,396.9 667.1,399.0 C664.7,401.0 662.3,407.3 659.9,409.7 C657.6,412.0 655.2,411.8 652.8,413.0 C650.4,414.2 648.0,416.8 645.6,416.8 C643.2,416.8 640.9,413.9 638.5,413.1 C636.1,412.3 633.7,412.1 631.3,412.0 C628.9,412.0 626.6,412.3 624.2,412.8 C621.8,413.2 619.4,413.8 617.0,414.6 C614.6,415.4 612.2,415.4 609.9,417.7 C607.5,420.0 605.1,427.1 602.7,428.5 C600.3,429.9 597.9,426.3 595.5,426.2 C593.1,426.2 590.7,429.5 588.3,428.2 C586.0,427.0 583.6,419.1 581.2,418.6 C578.8,418.2 576.4,421.9 574.0,425.5 C571.7,429.0 569.3,435.5 566.9,439.9 C564.5,444.3 562.1,449.2 559.7,451.9 C557.4,454.6 555.0,455.9 552.6,456.1 C550.2,456.3 547.8,454.0 545.4,453.0 C543.0,452.1 540.6,451.1 538.2,450.7 C535.8,450.3 533.5,449.9 531.1,450.7 C528.7,451.4 526.3,454.2 523.9,455.1 C521.5,455.9 519.1,455.5 516.7,455.7 C514.4,455.9 512.0,456.4 509.6,456.2 C507.3,455.9 504.8,454.0 502.4,454.2 C500.0,454.4 497.7,455.8 495.3,457.2 C492.9,458.6 490.6,461.4 488.2,462.6 C485.8,463.8 483.4,463.8 481.0,464.4 C478.6,465.0 476.2,464.9 473.8,466.1 C471.4,467.4 469.0,470.1 466.6,472.1 C464.2,474.1 461.8,476.1 459.4,478.1 C457.1,480.1 454.7,483.7 452.3,484.0 C449.9,484.4 447.6,481.3 445.3,480.0 C442.9,478.6 440.5,477.2 438.1,475.9 C435.7,474.5 433.3,472.5 431.0,471.8 C428.6,471.1 426.2,471.8 423.8,471.8 C421.4,471.8 419.1,470.7 416.7,471.8 C414.2,472.9 411.7,476.1 409.3,478.2 C406.8,480.4 404.4,482.5 402.0,484.6 C399.7,486.8 397.4,491.2 395.1,491.0 C392.7,490.9 390.4,486.0 388.0,483.5 C385.6,481.0 383.2,478.6 380.8,476.1 C378.4,473.6 376.0,469.8 373.6,468.6 C371.2,467.3 368.7,468.6 366.3,468.6 C363.9,468.6 361.5,468.6 359.1,468.6 C356.8,468.6 353.3,468.6 352.1,468.6 Z" fill="#1a6e77" fill-opacity="0.15" stroke="none" clip-path="url(#sweep470250010)"/>
<path d="M352.1,457.9 C353.3,457.9 356.8,457.9 359.1,457.9 C361.5,457.9 363.9,457.9 366.3,457.9 C368.7,457.9 371.2,456.2 373.6,457.9 C376.0,459.5 378.4,464.5 380.8,467.9 C383.2,471.2 385.6,474.6 388.0,477.9 C390.4,481.3 392.7,486.5 395.1,487.9 C397.4,489.4 399.7,487.0 402.0,486.6 C404.4,486.1 406.8,485.6 409.3,485.2 C411.7,484.7 414.2,485.6 416.7,483.8 C419.1,482.0 421.4,477.3 423.8,474.1 C426.2,470.9 428.6,468.0 431.0,464.4 C433.3,460.9 435.7,455.0 438.1,452.7 C440.5,450.4 442.9,452.0 445.3,450.6 C447.6,449.2 449.9,446.3 452.3,444.4 C454.7,442.5 457.1,440.9 459.4,439.2 C461.8,437.5 464.2,435.1 466.6,434.0 C469.0,433.0 471.4,433.0 473.8,433.0 C476.2,432.9 478.6,433.5 481.0,433.7 C483.4,433.8 485.8,434.0 488.2,434.0 C490.6,434.0 492.9,433.8 495.3,433.7 C497.7,433.7 500.0,434.0 502.4,433.8 C504.8,433.6 507.3,433.7 509.6,432.6 C512.0,431.5 514.4,428.0 516.7,427.3 C519.1,426.6 521.5,427.5 523.9,428.3 C526.3,429.1 528.7,430.9 531.1,432.3 C533.5,433.6 535.8,436.2 538.2,436.4 C540.6,436.6 543.0,435.9 545.4,433.5 C547.8,431.1 550.2,424.4 552.6,422.0 C555.0,419.6 557.4,419.8 559.7,419.1 C562.1,418.4 564.5,417.4 566.9,417.5 C569.3,417.7 571.7,419.1 574.0,420.0 C576.4,420.8 578.8,423.0 581.2,422.4 C583.6,421.9 586.0,417.1 588.3,416.8 C590.7,416.4 593.1,420.7 595.5,420.6 C597.9,420.5 600.3,416.5 602.7,416.3 C605.1,416.2 607.5,420.3 609.9,419.8 C612.2,419.4 614.6,414.7 617.0,413.6 C619.4,412.5 621.8,414.0 624.2,413.2 C626.6,412.4 628.9,410.0 631.3,408.7 C633.7,407.3 636.1,406.7 638.5,405.1 C640.9,403.5 643.2,400.2 645.6,398.8 C648.0,397.4 650.4,397.0 652.8,396.6 C655.2,396.2 657.6,396.6 659.9,396.4 C662.3,396.2 664.7,395.6 667.1,395.2 C669.5,394.8 671.9,394.8 674.3,394.0 C676.7,393.2 679.1,391.0 681.4,390.2 C683.8,389.4 686.2,389.8 688.6,389.2 C691.0,388.6 693.4,386.7 695.7,386.6 C698.1,386.4 700.5,387.7 702.9,388.4 C705.3,389.1 707.7,390.8 710.1,390.9 C712.5,390.9 714.8,389.7 717.2,388.8 C719.6,387.9 722.0,386.7 724.4,385.6 C726.8,384.5 729.2,383.8 731.6,382.3 C733.9,380.8 736.3,378.6 738.7,376.4 C741.1,374.2 743.5,371.5 745.9,368.9 C748.3,366.3 750.6,362.1 753.0,360.8 C755.4,359.4 757.8,360.7 760.2,360.8 C762.6,360.9 765.0,361.7 767.3,361.2 C769.7,360.8 772.1,358.5 774.5,357.9 C776.9,357.3 779.3,358.3 781.7,357.8 C784.1,357.2 786.4,355.0 788.8,354.7 C791.2,354.4 793.6,356.1 796.0,355.8 C798.4,355.6 801.9,353.4 803.1,353.2 C804.4,353.0 803.5,354.4 803.6,354.6" fill="none" stroke="#777" stroke-width="2.5" clip-path="url(#sweep470250010)"/>
<path d="M352.1,456.3 C353.3,456.3 356.8,456.3 359.1,456.3 C361.5,456.3 363.9,456.3 366.3,456.3 C368.7,456.3 371.2,455.5 373.6,456.3 C376.0,457.1 378.4,459.5 380.8,461.1 C383.2,462.7 385.6,464.2 388.0,465.8 C390.4,467.4 392.7,470.7 395.1,470.6 C397.4,470.4 399.7,466.8 402.0,465.0 C404.4,463.1 406.8,461.2 409.3,459.3 C411.7,457.5 414.2,454.7 416.7,453.7 C419.1,452.8 421.4,453.7 423.8,453.7 C426.2,453.7 428.6,452.9 431.0,453.7 C433.3,454.5 435.7,457.0 438.1,458.6 C440.5,460.3 442.9,461.9 445.3,463.5 C447.6,465.2 449.9,468.6 452.3,468.4 C454.7,468.2 457.1,464.3 459.4,462.2 C461.8,460.2 464.2,458.1 466.6,456.0 C469.0,454.0 471.4,451.4 473.8,449.8 C476.2,448.3 478.6,447.8 481.0,446.8 C483.4,445.8 485.8,445.3 488.2,443.8 C490.6,442.3 492.9,439.1 495.3,437.7 C497.7,436.3 500.0,435.4 502.4,435.4 C504.8,435.5 507.3,437.6 509.6,437.9 C512.0,438.2 514.4,437.5 516.7,437.3 C519.1,437.1 521.5,437.5 523.9,436.7 C526.3,436.0 528.7,433.3 531.1,432.7 C533.5,432.2 535.8,432.6 538.2,433.3 C540.6,434.0 543.0,435.7 545.4,437.1 C547.8,438.5 550.2,441.9 552.6,441.8 C555.0,441.7 557.4,439.5 559.7,436.4 C562.1,433.4 564.5,428.2 566.9,423.7 C569.3,419.2 571.7,412.4 574.0,409.4 C576.4,406.5 578.8,405.4 581.2,406.0 C583.6,406.7 586.0,412.1 588.3,413.2 C590.7,414.4 593.1,412.6 595.5,413.0 C597.9,413.4 600.3,416.0 602.7,415.6 C605.1,415.1 607.5,411.7 609.9,410.3 C612.2,408.9 614.6,408.4 617.0,407.1 C619.4,405.7 621.8,403.6 624.2,402.4 C626.6,401.3 628.9,400.2 631.3,400.2 C633.7,400.1 636.1,401.1 638.5,402.0 C640.9,403.0 643.2,405.6 645.6,406.0 C648.0,406.3 650.4,405.0 652.8,404.1 C655.2,403.1 657.6,402.1 659.9,400.1 C662.3,398.1 664.7,394.0 667.1,392.0 C669.5,390.0 671.9,388.5 674.3,387.9 C676.7,387.3 679.1,388.9 681.4,388.5 C683.8,388.1 686.2,386.2 688.6,385.5 C691.0,384.8 693.4,386.1 695.7,384.3 C698.1,382.5 700.5,376.0 702.9,374.7 C705.3,373.5 707.7,377.7 710.1,377.0 C712.5,376.2 714.8,369.8 717.2,370.1 C719.6,370.4 722.0,378.0 724.4,378.8 C726.8,379.6 729.2,375.1 731.6,375.1 C733.9,375.2 736.3,380.1 738.7,379.0 C741.1,377.9 743.5,369.3 745.9,368.4 C748.3,367.5 750.6,373.9 753.0,373.7 C755.4,373.6 757.8,367.8 760.2,367.7 C762.6,367.6 765.0,372.8 767.3,373.1 C769.7,373.5 772.1,369.5 774.5,369.8 C776.9,370.1 779.3,375.4 781.7,374.9 C784.1,374.4 786.4,368.8 788.8,367.0 C791.2,365.2 793.6,364.8 796.0,364.1 C798.4,363.4 800.8,362.7 803.1,362.7 C805.5,362.7 807.9,364.2 810.3,364.1 C812.7,364.0 815.1,363.9 817.5,362.3 C819.8,360.7 822.2,356.9 824.6,354.7 C827.0,352.5 829.4,351.6 831.8,349.0 C834.2,346.4 836.6,340.5 838.9,339.2 C841.3,337.9 843.7,340.1 846.1,341.1 C848.5,342.1 850.9,345.2 853.3,345.3 C855.6,345.4 858.0,342.6 860.4,341.7 C862.8,340.8 865.2,340.5 867.6,339.8 C870.0,339.1 872.4,336.2 874.7,337.6 C877.1,339.0 879.5,346.9 881.9,348.1 C884.3,349.3 886.7,344.6 889.1,345.0 C891.4,345.3 893.8,347.7 896.2,350.3 C898.6,353.0 901.0,356.0 903.4,360.7 C905.8,365.4 908.5,373.8 910.5,378.3 C912.6,382.8 914.9,385.9 915.7,387.5" fill="none" stroke="#1a6e77" stroke-width="2.5" clip-path="url(#sweep470250010)"/>
<path d="M 803.6,348.6 L 809.6,354.6 L 803.6,360.6 L 797.6,354.6 Z" fill="#ded5bd" stroke="#777" stroke-width="2"><title>baseline: mean finish 2.5k, train 0.68</title></path>
<path d="M 915.7,381.5 L 921.7,387.5 L 915.7,393.5 L 909.7,387.5 Z" fill="#ded5bd" stroke="#1a6e77" stroke-width="2"><title>elicited: mean finish 9.8k, train 0.47</title></path>
<text x="258" y="514" text-anchor="middle" font-size="14.5" fill="#333" font-weight="700">Whitman</text>
<line x1="62" y1="708.0" x2="454" y2="708.0" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="712.0" text-anchor="end" font-size="13" fill="#333">0.00</text>
<line x1="62" y1="670.1" x2="454" y2="670.1" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="674.1" text-anchor="end" font-size="13" fill="#333">0.25</text>
<line x1="62" y1="632.2" x2="454" y2="632.2" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="636.2" text-anchor="end" font-size="13" fill="#333">0.50</text>
<line x1="62" y1="594.2" x2="454" y2="594.2" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="598.2" text-anchor="end" font-size="13" fill="#333">0.75</text>
<line x1="62" y1="556.3" x2="454" y2="556.3" stroke="#333" stroke-opacity="0.10"/>
<text x="54" y="560.3" text-anchor="end" font-size="13" fill="#333">1.00</text>
<line x1="70.6" y1="526" x2="70.6" y2="708" stroke="#333" stroke-opacity="0.1"/>
<text x="70.6" y="726" text-anchor="middle" font-size="13" fill="#333">100</text>
<line x1="127.4" y1="526" x2="127.4" y2="708" stroke="#333" stroke-opacity="0.1"/>
<text x="127.4" y="726" text-anchor="middle" font-size="13" fill="#333">200</text>
<line x1="202.4" y1="526" x2="202.4" y2="708" stroke="#333" stroke-opacity="0.04"/>
<line x1="259.2" y1="526" x2="259.2" y2="708" stroke="#333" stroke-opacity="0.1"/>
<text x="259.2" y="726" text-anchor="middle" font-size="13" fill="#333">1k</text>
<line x1="315.9" y1="526" x2="315.9" y2="708" stroke="#333" stroke-opacity="0.1"/>
<text x="315.9" y="726" text-anchor="middle" font-size="13" fill="#333">2k</text>
<line x1="390.9" y1="526" x2="390.9" y2="708" stroke="#333" stroke-opacity="0.04"/>
<line x1="447.7" y1="526" x2="447.7" y2="708" stroke="#333" stroke-opacity="0.10"/>
<text x="447.7" y="726" text-anchor="middle" font-size="13" fill="#333">10k</text>
<line x1="62" y1="526" x2="62" y2="708" stroke="#333" stroke-width="1.5"/>
<line x1="62" y1="708" x2="454" y2="708" stroke="#333" stroke-width="1.5"/>
<text x="258" y="744" text-anchor="middle" font-size="13.5" fill="#333">labels used (log scale)</text>
<text x="13" y="617" text-anchor="middle" font-size="13.5" fill="#333" transform="rotate(-90 13 617)">latest train score</text>
<g><line x1="62" y1="635.0" x2="454" y2="635.0" stroke="#777" stroke-width="1.4" stroke-dasharray="6 5" stroke-opacity="0.75"/><text x="450.0" y="631.0" text-anchor="end" font-size="11.5" fill="#777">eval 0.48</text></g>
<g><line x1="62" y1="535.7" x2="454" y2="535.7" stroke="#1a6e77" stroke-width="1.4" stroke-dasharray="6 5" stroke-opacity="0.75"/><text x="450.0" y="531.7" text-anchor="end" font-size="11.5" fill="#1a6e77">eval 1.14</text></g>
<clipPath id="sweep0500010"><rect x="60" y="524" width="396" height="186"/></clipPath>
<path d="M-117.9,696.3 C-116.7,696.3 -113.2,696.3 -110.9,696.3 C-108.5,696.3 -106.1,696.3 -103.7,696.3 C-101.3,696.3 -98.8,696.7 -96.4,696.3 C-94.0,695.8 -91.6,694.5 -89.2,693.7 C-86.8,692.8 -84.4,692.0 -82.0,691.1 C-79.6,690.3 -77.3,688.2 -74.9,688.6 C-72.6,688.9 -70.3,691.7 -68.0,693.3 C-65.6,694.9 -63.2,696.4 -60.7,698.0 C-58.3,699.6 -55.8,701.3 -53.3,702.8 C-50.9,704.2 -48.6,705.5 -46.2,706.8 C-43.8,708.2 -41.4,709.9 -39.0,710.9 C-36.7,711.8 -34.3,712.8 -31.9,712.8 C-29.5,712.8 -27.1,711.6 -24.7,710.7 C-22.4,709.8 -20.1,708.5 -17.7,707.4 C-15.3,706.3 -12.9,705.2 -10.6,704.1 C-8.2,703.0 -5.8,701.6 -3.4,700.8 C-1.0,699.9 1.4,699.6 3.8,699.0 C6.2,698.5 8.6,697.8 11.0,697.2 C13.4,696.6 15.8,696.2 18.2,695.4 C20.6,694.7 22.9,693.0 25.3,692.7 C27.7,692.4 30.0,693.0 32.4,693.5 C34.8,693.9 37.3,694.7 39.6,695.4 C42.0,696.0 44.4,696.9 46.7,697.4 C49.1,698.0 51.5,698.9 53.9,698.6 C56.3,698.3 58.7,697.0 61.1,695.7 C63.5,694.4 65.8,692.5 68.2,690.7 C70.6,688.8 73.0,686.5 75.4,684.5 C77.8,682.5 80.2,680.0 82.6,678.6 C85.0,677.1 87.4,676.7 89.7,675.6 C92.1,674.4 94.5,672.7 96.9,671.6 C99.3,670.5 101.7,669.4 104.0,669.1 C106.4,668.8 108.8,669.0 111.2,669.6 C113.6,670.3 116.0,672.3 118.3,673.1 C120.7,673.8 123.1,674.4 125.5,674.1 C127.9,673.9 130.3,673.3 132.7,671.5 C135.1,669.7 137.5,666.2 139.9,663.3 C142.2,660.3 144.6,656.2 147.0,653.6 C149.4,651.0 151.8,648.2 154.2,647.5 C156.6,646.8 158.9,648.7 161.3,649.2 C163.7,649.7 166.1,651.2 168.5,650.6 C170.9,649.9 173.2,647.5 175.6,645.1 C178.0,642.7 180.4,638.7 182.8,636.3 C185.2,633.9 187.6,632.3 189.9,630.8 C192.3,629.2 194.7,628.1 197.1,626.8 C199.5,625.5 201.9,623.6 204.3,622.9 C206.7,622.1 209.1,621.5 211.4,622.1 C213.8,622.7 216.2,625.7 218.6,626.4 C221.0,627.1 223.4,626.5 225.7,626.4 C228.1,626.3 230.5,626.7 232.9,625.9 C235.3,625.0 237.7,622.1 240.1,621.3 C242.5,620.5 244.8,621.0 247.2,621.1 C249.6,621.2 252.0,621.6 254.4,622.1 C256.8,622.6 259.2,623.4 261.6,624.0 C263.9,624.7 266.3,626.6 268.7,626.1 C271.1,625.7 273.5,623.0 275.9,621.4 C278.3,619.8 280.6,618.3 283.0,616.4 C285.4,614.6 287.8,611.5 290.2,610.3 C292.6,609.2 295.0,609.4 297.3,609.5 C299.7,609.6 302.1,610.8 304.5,611.1 C306.9,611.4 309.3,611.3 311.7,611.3 C314.1,611.3 316.4,611.5 318.8,611.1 C321.2,610.7 324.4,609.2 326.0,608.7 C327.5,608.3 327.7,608.6 328.1,608.6 L328.1,655.5 C327.7,655.9 327.5,656.6 326.0,657.4 C324.4,658.3 321.2,659.9 318.8,660.7 C316.4,661.4 314.1,661.5 311.7,661.7 C309.3,661.9 306.9,662.0 304.5,661.8 C302.1,661.6 299.7,660.4 297.3,660.6 C295.0,660.9 292.6,662.5 290.2,663.3 C287.8,664.0 285.4,664.1 283.0,665.2 C280.6,666.3 278.3,669.1 275.9,670.0 C273.5,670.8 271.1,670.8 268.7,670.4 C266.3,669.9 263.9,668.3 261.6,667.3 C259.2,666.3 256.8,664.7 254.4,664.2 C252.0,663.7 249.6,663.6 247.2,664.0 C244.8,664.5 242.5,665.8 240.1,666.7 C237.7,667.7 235.3,668.9 232.9,669.7 C230.5,670.5 228.1,671.8 225.7,671.6 C223.4,671.4 221.0,669.5 218.6,668.4 C216.2,667.3 213.8,665.8 211.4,664.9 C209.1,664.0 206.7,662.4 204.3,663.0 C201.9,663.6 199.5,666.7 197.1,668.2 C194.7,669.8 192.3,672.1 189.9,672.3 C187.6,672.6 185.2,669.2 182.8,669.8 C180.4,670.3 178.0,674.4 175.6,675.7 C173.2,677.0 170.9,676.5 168.5,677.6 C166.1,678.7 163.7,682.1 161.3,682.2 C158.9,682.3 156.6,678.8 154.2,678.2 C151.8,677.6 149.4,678.2 147.0,678.9 C144.6,679.6 142.2,680.9 139.9,682.3 C137.5,683.7 135.1,686.4 132.7,687.5 C130.3,688.5 127.9,688.4 125.5,688.7 C123.1,688.9 120.7,689.3 118.3,689.2 C116.0,689.1 113.6,688.1 111.2,688.0 C108.8,687.9 106.4,688.2 104.0,688.4 C101.7,688.6 99.3,688.6 96.9,689.0 C94.5,689.4 92.1,690.0 89.7,690.8 C87.4,691.6 85.0,692.4 82.6,693.7 C80.2,694.9 77.8,696.9 75.4,698.2 C73.0,699.5 70.6,700.4 68.2,701.2 C65.8,702.1 63.5,702.6 61.1,703.1 C58.7,703.5 56.3,704.0 53.9,703.9 C51.5,703.8 49.1,703.2 46.7,702.5 C44.4,701.8 42.0,700.2 39.6,699.7 C37.3,699.2 34.8,699.5 32.4,699.5 C30.0,699.6 27.7,699.4 25.3,700.1 C22.9,700.8 20.6,702.8 18.2,703.6 C15.8,704.4 13.4,704.6 11.0,705.1 C8.6,705.6 6.2,705.6 3.8,706.7 C1.4,707.7 -1.0,709.7 -3.4,711.4 C-5.8,713.1 -8.2,715.0 -10.6,716.7 C-12.9,718.5 -15.3,721.3 -17.7,722.1 C-20.1,722.9 -22.4,721.8 -24.7,721.5 C-27.1,721.2 -29.5,720.7 -31.9,720.1 C-34.3,719.5 -36.7,718.5 -39.0,718.0 C-41.4,717.6 -43.8,717.6 -46.2,717.4 C-48.6,717.2 -50.9,717.0 -53.3,716.8 C-55.8,716.6 -58.3,716.4 -60.7,716.1 C-63.2,715.9 -65.6,715.7 -68.0,715.5 C-70.3,715.3 -72.6,714.7 -74.9,714.9 C-77.3,715.2 -79.6,716.3 -82.0,717.0 C-84.4,717.7 -86.8,718.4 -89.2,719.1 C-91.6,719.8 -94.0,720.9 -96.4,721.3 C-98.8,721.6 -101.3,721.3 -103.7,721.3 C-106.1,721.3 -108.5,721.3 -110.9,721.3 C-113.2,721.3 -116.7,721.3 -117.9,721.3 Z" fill="#777" fill-opacity="0.15" stroke="none" clip-path="url(#sweep0500010)"/>
<path d="M-117.9,711.6 C-116.7,711.6 -113.2,711.6 -110.9,711.6 C-108.5,711.6 -106.1,711.6 -103.7,711.6 C-101.3,711.6 -98.8,712.6 -96.4,711.6 C-94.0,710.6 -91.6,707.6 -89.2,705.6 C-86.8,703.6 -84.4,701.6 -82.0,699.6 C-79.6,697.6 -77.3,694.5 -74.9,693.6 C-72.6,692.7 -70.3,694.0 -68.0,694.2 C-65.6,694.4 -63.2,694.5 -60.7,694.7 C-58.3,694.9 -55.8,695.6 -53.3,695.3 C-50.9,695.0 -48.6,693.6 -46.2,692.7 C-43.8,691.9 -41.4,690.9 -39.0,690.1 C-36.7,689.4 -34.3,688.3 -31.9,688.1 C-29.5,687.8 -27.1,688.8 -24.7,688.6 C-22.4,688.3 -20.1,687.2 -17.7,686.7 C-15.3,686.1 -12.9,685.8 -10.6,685.4 C-8.2,685.0 -5.8,684.2 -3.4,684.2 C-1.0,684.2 1.4,685.0 3.8,685.4 C6.2,685.8 8.6,685.6 11.0,686.6 C13.4,687.5 15.8,690.3 18.2,691.3 C20.6,692.2 22.9,692.1 25.3,692.3 C27.7,692.4 30.0,691.6 32.4,692.1 C34.8,692.7 37.3,695.4 39.6,695.7 C42.0,696.0 44.4,694.5 46.7,693.9 C49.1,693.3 51.5,693.9 53.9,692.1 C56.3,690.2 58.7,684.3 61.1,682.8 C63.5,681.4 65.8,683.3 68.2,683.5 C70.6,683.7 73.0,684.0 75.4,683.9 C77.8,683.9 80.2,684.7 82.6,683.3 C85.0,681.9 87.4,677.7 89.7,675.7 C92.1,673.7 94.5,671.7 96.9,671.3 C99.3,670.9 101.7,673.2 104.0,673.3 C106.4,673.4 108.8,674.6 111.2,671.7 C113.6,668.8 116.0,661.1 118.3,655.7 C120.7,650.2 123.1,644.2 125.5,639.0 C127.9,633.7 130.3,626.2 132.7,624.3 C135.1,622.4 137.5,627.8 139.9,627.4 C142.2,627.0 144.6,621.3 147.0,622.1 C149.4,622.8 151.8,630.2 154.2,631.8 C156.6,633.5 158.9,632.8 161.3,631.9 C163.7,631.0 166.1,628.6 168.5,626.5 C170.9,624.3 173.2,621.2 175.6,619.0 C178.0,616.8 180.4,613.2 182.8,613.4 C185.2,613.6 187.6,619.9 189.9,620.4 C192.3,620.9 194.7,617.6 197.1,616.2 C199.5,614.7 201.9,611.9 204.3,611.8 C206.7,611.7 209.1,614.2 211.4,615.4 C213.8,616.5 216.2,618.8 218.6,618.6 C221.0,618.4 223.4,616.8 225.7,614.2 C228.1,611.5 230.5,604.9 232.9,602.6 C235.3,600.3 237.7,599.5 240.1,600.2 C242.5,600.9 244.8,605.6 247.2,606.7 C249.6,607.8 252.0,607.2 254.4,606.8 C256.8,606.3 259.2,605.0 261.6,604.0 C263.9,603.1 266.3,601.7 268.7,601.3 C271.1,600.8 273.5,601.7 275.9,601.5 C278.3,601.3 280.6,600.2 283.0,600.0 C285.4,599.7 287.8,600.0 290.2,600.0 C292.6,600.0 295.0,600.3 297.3,600.0 C299.7,599.7 302.1,598.6 304.5,598.2 C306.9,597.8 309.3,597.5 311.7,597.7 C314.1,597.9 316.4,599.6 318.8,599.3 C321.2,599.1 323.6,598.2 326.0,596.4 C328.4,594.6 330.8,591.2 333.1,588.4 C335.5,585.6 337.9,581.5 340.3,579.5 C342.7,577.6 345.1,577.6 347.5,576.7 C349.8,575.9 352.2,575.8 354.6,574.4 C357.0,572.9 359.4,569.5 361.8,568.1 C364.2,566.6 366.6,566.7 368.9,565.7 C371.3,564.6 373.7,562.6 376.1,561.9 C378.5,561.1 380.9,561.9 383.3,561.0 C385.6,560.2 388.0,556.7 390.4,556.5 C392.8,556.3 395.2,559.8 397.6,559.9 C400.0,560.0 402.4,557.7 404.7,557.2 C407.1,556.7 409.5,558.3 411.9,556.8 C414.3,555.4 416.7,550.7 419.1,548.5 C421.4,546.4 423.8,545.7 426.2,543.9 C428.6,542.0 431.0,538.9 433.4,537.3 C435.8,535.8 438.3,535.3 440.5,534.6 C442.8,533.9 445.7,533.6 446.7,533.4 L446.7,547.5 C445.7,547.7 442.8,548.3 440.5,548.6 C438.3,548.9 435.8,548.5 433.4,549.2 C431.0,550.0 428.6,551.9 426.2,553.2 C423.8,554.6 421.4,554.8 419.1,557.6 C416.7,560.3 414.3,566.5 411.9,569.7 C409.5,572.9 407.1,574.6 404.7,576.7 C402.4,578.8 400.0,581.3 397.6,582.3 C395.2,583.4 392.8,579.7 390.4,583.2 C388.0,586.8 385.6,600.0 383.3,603.5 C380.9,607.1 378.5,604.4 376.1,604.5 C373.7,604.6 371.3,606.7 368.9,604.1 C366.6,601.4 364.2,590.0 361.8,588.4 C359.4,586.8 357.0,593.0 354.6,594.5 C352.2,596.0 349.8,596.2 347.5,597.5 C345.1,598.7 342.7,600.8 340.3,602.2 C337.9,603.6 335.5,604.6 333.1,605.9 C330.8,607.3 328.4,609.6 326.0,610.3 C323.6,611.0 321.2,610.5 318.8,610.3 C316.4,610.1 314.1,608.8 311.7,608.9 C309.3,609.1 306.9,610.1 304.5,611.2 C302.1,612.3 299.7,614.2 297.3,615.5 C295.0,616.9 292.6,618.0 290.2,619.4 C287.8,620.7 285.4,622.3 283.0,623.5 C280.6,624.7 278.3,625.1 275.9,626.4 C273.5,627.8 271.1,630.4 268.7,631.4 C266.3,632.4 263.9,632.8 261.6,632.4 C259.2,632.1 256.8,631.1 254.4,629.4 C252.0,627.7 249.6,624.5 247.2,622.3 C244.8,620.0 242.5,616.5 240.1,615.9 C237.7,615.3 235.3,616.5 232.9,618.9 C230.5,621.2 228.1,628.2 225.7,630.0 C223.4,631.8 221.0,629.8 218.6,629.6 C216.2,629.3 213.8,628.9 211.4,628.5 C209.1,628.1 206.7,625.4 204.3,627.1 C201.9,628.8 199.5,635.6 197.1,638.8 C194.7,642.0 192.3,645.3 189.9,646.5 C187.6,647.7 185.2,645.8 182.8,646.0 C180.4,646.3 178.0,646.5 175.6,647.9 C173.2,649.3 170.9,653.0 168.5,654.2 C166.1,655.5 163.7,654.6 161.3,655.7 C158.9,656.7 156.6,660.3 154.2,660.6 C151.8,660.8 149.4,656.2 147.0,657.0 C144.6,657.7 142.2,664.5 139.9,665.0 C137.5,665.4 135.1,658.7 132.7,659.7 C130.3,660.7 127.9,666.6 125.5,671.0 C123.1,675.4 120.7,680.0 118.3,686.0 C116.0,692.0 113.6,703.6 111.2,706.8 C108.8,710.1 106.4,707.3 104.0,705.4 C101.7,703.4 99.3,697.6 96.9,695.3 C94.5,692.9 92.1,690.6 89.7,691.3 C87.4,692.0 85.0,697.0 82.6,699.3 C80.2,701.6 77.8,702.7 75.4,705.0 C73.0,707.3 70.6,710.9 68.2,713.0 C65.8,715.0 63.5,714.5 61.1,717.4 C58.7,720.3 56.3,729.2 53.9,730.4 C51.5,731.6 49.1,726.6 46.7,724.7 C44.4,722.8 42.0,721.0 39.6,718.9 C37.3,716.9 34.8,713.0 32.4,712.5 C30.0,712.0 27.7,715.3 25.3,715.7 C22.9,716.1 20.6,716.0 18.2,715.0 C15.8,714.0 13.4,711.3 11.0,709.7 C8.6,708.2 6.2,706.1 3.8,705.9 C1.4,705.7 -1.0,707.2 -3.4,708.5 C-5.8,709.8 -8.2,711.9 -10.6,713.7 C-12.9,715.4 -15.3,718.0 -17.7,718.8 C-20.1,719.6 -22.4,719.1 -24.7,718.6 C-27.1,718.1 -29.5,716.3 -31.9,715.7 C-34.3,715.2 -36.7,715.0 -39.0,715.3 C-41.4,715.7 -43.8,717.0 -46.2,717.8 C-48.6,718.6 -50.9,720.0 -53.3,720.2 C-55.8,720.4 -58.3,719.4 -60.7,719.1 C-63.2,718.7 -65.6,718.4 -68.0,718.0 C-70.3,717.6 -72.6,717.1 -74.9,716.9 C-77.3,716.7 -79.6,716.8 -82.0,716.7 C-84.4,716.7 -86.8,716.6 -89.2,716.6 C-91.6,716.5 -94.0,716.4 -96.4,716.4 C-98.8,716.4 -101.3,716.4 -103.7,716.4 C-106.1,716.4 -108.5,716.4 -110.9,716.4 C-113.2,716.4 -116.7,716.4 -117.9,716.4 Z" fill="#1a6e77" fill-opacity="0.15" stroke="none" clip-path="url(#sweep0500010)"/>
<path d="M-117.9,708.8 C-116.7,708.8 -113.2,708.8 -110.9,708.8 C-108.5,708.8 -106.1,708.8 -103.7,708.8 C-101.3,708.8 -98.8,709.1 -96.4,708.8 C-94.0,708.4 -91.6,707.2 -89.2,706.4 C-86.8,705.6 -84.4,704.9 -82.0,704.1 C-79.6,703.3 -77.3,701.7 -74.9,701.7 C-72.6,701.8 -70.3,703.5 -68.0,704.4 C-65.6,705.3 -63.2,706.2 -60.7,707.1 C-58.3,708.0 -55.8,708.9 -53.3,709.8 C-50.9,710.6 -48.6,711.3 -46.2,712.1 C-43.8,712.9 -41.4,713.7 -39.0,714.4 C-36.7,715.2 -34.3,716.2 -31.9,716.4 C-29.5,716.7 -27.1,716.4 -24.7,716.1 C-22.4,715.8 -20.1,715.7 -17.7,714.8 C-15.3,713.8 -12.9,711.9 -10.6,710.4 C-8.2,709.0 -5.8,707.3 -3.4,706.1 C-1.0,704.8 1.4,703.7 3.8,702.8 C6.2,702.0 8.6,701.7 11.0,701.2 C13.4,700.6 15.8,700.3 18.2,699.5 C20.6,698.7 22.9,696.9 25.3,696.4 C27.7,695.9 30.0,696.3 32.4,696.5 C34.8,696.7 37.3,697.0 39.6,697.6 C42.0,698.1 44.4,699.3 46.7,700.0 C49.1,700.6 51.5,701.3 53.9,701.2 C56.3,701.1 58.7,700.3 61.1,699.4 C63.5,698.5 65.8,697.3 68.2,696.0 C70.6,694.6 73.0,693.0 75.4,691.3 C77.8,689.7 80.2,687.5 82.6,686.1 C85.0,684.8 87.4,684.2 89.7,683.2 C92.1,682.2 94.5,681.1 96.9,680.3 C99.3,679.6 101.7,679.0 104.0,678.7 C106.4,678.5 108.8,678.4 111.2,678.8 C113.6,679.2 116.0,680.7 118.3,681.1 C120.7,681.6 123.1,681.7 125.5,681.4 C127.9,681.1 130.3,680.9 132.7,679.5 C135.1,678.0 137.5,675.0 139.9,672.8 C142.2,670.6 144.6,667.9 147.0,666.2 C149.4,664.6 151.8,662.9 154.2,662.9 C156.6,662.8 158.9,665.5 161.3,665.7 C163.7,665.9 166.1,665.0 168.5,664.1 C170.9,663.2 173.2,662.2 175.6,660.4 C178.0,658.6 180.4,654.5 182.8,653.0 C185.2,651.5 187.6,652.5 189.9,651.5 C192.3,650.6 194.7,649.0 197.1,647.5 C199.5,646.1 201.9,643.6 204.3,642.9 C206.7,642.3 209.1,642.8 211.4,643.5 C213.8,644.3 216.2,646.5 218.6,647.4 C221.0,648.3 223.4,648.9 225.7,649.0 C228.1,649.1 230.5,648.6 232.9,647.8 C235.3,647.0 237.7,644.9 240.1,644.0 C242.5,643.2 244.8,642.7 247.2,642.6 C249.6,642.4 252.0,642.7 254.4,643.2 C256.8,643.7 259.2,644.8 261.6,645.7 C263.9,646.5 266.3,648.2 268.7,648.2 C271.1,648.2 273.5,646.9 275.9,645.7 C278.3,644.5 280.6,642.3 283.0,640.8 C285.4,639.3 287.8,637.8 290.2,636.8 C292.6,635.8 295.0,635.1 297.3,635.1 C299.7,635.0 302.1,636.2 304.5,636.5 C306.9,636.7 309.3,636.6 311.7,636.5 C314.1,636.4 316.4,636.4 318.8,635.9 C321.2,635.3 324.4,633.7 326.0,633.1 C327.5,632.4 327.7,632.2 328.1,632.1" fill="none" stroke="#777" stroke-width="2.5" clip-path="url(#sweep0500010)"/>
<path d="M-117.9,714.0 C-116.7,714.0 -113.2,714.0 -110.9,714.0 C-108.5,714.0 -106.1,714.0 -103.7,714.0 C-101.3,714.0 -98.8,714.5 -96.4,714.0 C-94.0,713.5 -91.6,712.1 -89.2,711.1 C-86.8,710.1 -84.4,709.1 -82.0,708.2 C-79.6,707.2 -77.3,705.6 -74.9,705.2 C-72.6,704.9 -70.3,705.8 -68.0,706.1 C-65.6,706.4 -63.2,706.6 -60.7,706.9 C-58.3,707.2 -55.8,708.0 -53.3,707.7 C-50.9,707.5 -48.6,706.1 -46.2,705.2 C-43.8,704.4 -41.4,703.3 -39.0,702.7 C-36.7,702.2 -34.3,701.8 -31.9,701.9 C-29.5,702.0 -27.1,703.4 -24.7,703.6 C-22.4,703.7 -20.1,703.4 -17.7,702.7 C-15.3,702.1 -12.9,700.6 -10.6,699.5 C-8.2,698.5 -5.8,697.0 -3.4,696.3 C-1.0,695.7 1.4,695.4 3.8,695.7 C6.2,696.0 8.6,696.9 11.0,698.2 C13.4,699.4 15.8,702.2 18.2,703.2 C20.6,704.1 22.9,704.1 25.3,704.0 C27.7,703.9 30.0,701.8 32.4,702.3 C34.8,702.9 37.3,706.2 39.6,707.3 C42.0,708.5 44.4,708.6 46.7,709.3 C49.1,709.9 51.5,712.8 53.9,711.2 C56.3,709.7 58.7,702.3 61.1,700.1 C63.5,697.9 65.8,699.2 68.2,698.2 C70.6,697.3 73.0,695.6 75.4,694.5 C77.8,693.3 80.2,693.1 82.6,691.3 C85.0,689.4 87.4,684.8 89.7,683.5 C92.1,682.2 94.5,682.3 96.9,683.3 C99.3,684.3 101.7,688.3 104.0,689.3 C106.4,690.3 108.8,692.3 111.2,689.3 C113.6,686.2 116.0,676.6 118.3,670.9 C120.7,665.1 123.1,659.8 125.5,655.0 C127.9,650.1 130.3,643.5 132.7,642.0 C135.1,640.5 137.5,646.6 139.9,646.2 C142.2,645.8 144.6,639.5 147.0,639.5 C149.4,639.5 151.8,645.5 154.2,646.2 C156.6,646.9 158.9,644.7 161.3,643.8 C163.7,642.8 166.1,642.1 168.5,640.4 C170.9,638.6 173.2,635.2 175.6,633.5 C178.0,631.7 180.4,629.7 182.8,629.7 C185.2,629.7 187.6,633.8 189.9,633.4 C192.3,633.1 194.7,629.8 197.1,627.5 C199.5,625.1 201.9,620.4 204.3,619.4 C206.7,618.5 209.1,621.2 211.4,622.0 C213.8,622.7 216.2,624.1 218.6,624.1 C221.0,624.1 223.4,624.3 225.7,622.1 C228.1,619.8 230.5,613.1 232.9,610.7 C235.3,608.4 237.7,607.4 240.1,608.1 C242.5,608.7 244.8,612.8 247.2,614.5 C249.6,616.2 252.0,617.5 254.4,618.1 C256.8,618.7 259.2,618.5 261.6,618.2 C263.9,617.9 266.3,617.1 268.7,616.3 C271.1,615.6 273.5,614.7 275.9,614.0 C278.3,613.2 280.6,612.5 283.0,611.7 C285.4,611.0 287.8,610.3 290.2,609.7 C292.6,609.0 295.0,608.6 297.3,607.8 C299.7,606.9 302.1,605.4 304.5,604.7 C306.9,604.0 309.3,603.3 311.7,603.3 C314.1,603.3 316.4,604.8 318.8,604.8 C321.2,604.8 323.6,604.6 326.0,603.4 C328.4,602.1 330.8,599.2 333.1,597.2 C335.5,595.1 337.9,592.5 340.3,590.9 C342.7,589.2 345.1,588.2 347.5,587.1 C349.8,586.0 352.2,585.9 354.6,584.4 C357.0,583.0 359.4,578.1 361.8,578.2 C364.2,578.3 366.6,584.0 368.9,584.9 C371.3,585.7 373.7,583.6 376.1,583.2 C378.5,582.7 380.9,584.5 383.3,582.3 C385.6,580.1 388.0,571.7 390.4,569.9 C392.8,568.0 395.2,571.6 397.6,571.1 C400.0,570.7 402.4,568.3 404.7,567.0 C407.1,565.7 409.5,565.6 411.9,563.3 C414.3,560.9 416.7,555.5 419.1,553.0 C421.4,550.6 423.8,550.2 426.2,548.6 C428.6,546.9 431.0,544.5 433.4,543.3 C435.8,542.1 438.3,542.1 440.5,541.6 C442.8,541.1 445.7,540.6 446.7,540.4" fill="none" stroke="#1a6e77" stroke-width="2.5" clip-path="url(#sweep0500010)"/>
<path d="M 328.1,626.1 L 334.1,632.1 L 328.1,638.1 L 322.1,632.1 Z" fill="#ded5bd" stroke="#777" stroke-width="2"><title>baseline: mean finish 2.3k, train 0.50</title></path>
<path d="M 446.7,534.4 L 452.7,540.4 L 446.7,546.4 L 440.7,540.4 Z" fill="#ded5bd" stroke="#1a6e77" stroke-width="2"><title>elicited: mean finish 9.9k, train 1.10</title></path>
<line x1="620" y1="608" x2="652" y2="608" stroke="#1a6e77" stroke-width="2.8"/><text x="660" y="613" font-size="16" fill="#1a6e77" font-weight="700">elicited</text>
<line x1="620" y1="634" x2="652" y2="634" stroke="#777" stroke-width="2.8"/><text x="660" y="639" font-size="16" fill="#777" font-weight="700">baseline</text>
</svg>
<figcaption>Fig. A4: Per-judge trajectories at budget 10000.</figcaption>
</figure>

### A.6 Some ineffective methods

We had some negative results where attempted methods failed to have a positive effect on performance. This does not mean the methods cannot work with more effort put into them, but we leave this as a note.

Methods:

1. A more intricate multi-agent scaffold that let a manager agent assign budget to sub agents, and then observe their results and experiments.
2. Other prompting tests, for example a long system prompt addition that instructed the agent to really try, and tried to make it clear what it means to really try on a task, without specific reference to the target task.

<!--
  v2 skeleton — sections available to pull in from v1
  (_posts/2026-06-10-iro-elicitation.md), see menu in chat:

  1.  Why elicitation (3 motivations)
  2.  Setup (models, judges, normalization, baseline-pooling footnote)
  3.  Forcing scaffolds at b10000 — Fig 1 bar (normal / work harder / gate / handoff)
  4.  First-vs-last submission improvement — Fig 2 bar
  5.  Exhaustion behavior + work harder quotes (+ Appendix A.2)
  6.  Effort is more than labels — Fig 3 inspection/total tokens
  7.  A will theory of agents (conceptual section)
  8.  Prompt interventions at budget 1k — Fig 4 bar + reward-hacking footnote
  9.  Staged handoff — Fig 5 train curves at budget 1k
  10. Putting it together at b10000 — Fig 6 bar
  11. Stopping depth — Fig 7 train score vs optimizer tokens
  12. Takeaways
  13. What's next
  14. Appendices: A.1 intervention prompts, A.2 quotes, A.3 per-judge results
-->
