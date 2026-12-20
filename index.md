---
layout: default
---

<div class="home-minimal">
    <div class="home-row">
        <div class="hero">
            <h1>Fulcrum</h1>

            <div class="hero-prose">
                <p>We work on measuring and optimizing model performance in fuzzy domains.</p>

                <p>Current post-training pushes models into a narrow set of model personas. It's hard to get out of that basin, because it's hard to measure what these models lack (things like communication, truthfulness, etc.).</p>

                <p>Understanding how to do this new kind of behavioral optimization, through post-training, elicitation, and metric design, will be critical to safely navigating the intelligence explosion. We aim to solve this problem.</p>

                <p>Our latest release is <a href="https://echo.fulcrum.inc/">Echo</a>, a writing model that takes on the voice of the author you name.</p>
            </div>

            <div class="home-links">
                <a href="{{ '/research' | relative_url }}">research</a>
                <a href="{{ '/blog' | relative_url }}">writing</a>
                <a href="https://jobs.ashbyhq.com/fulcrum-inc">careers</a>
                <a href="mailto:team@fulcrum.inc">contact</a>
                <a href="https://x.com/fulcrum_inc">x</a>
            </div>

            <form action="https://fulcruminc.substack.com/subscribe" method="get" class="signup-form" target="_blank" rel="noopener">
                <input type="email" name="email" required placeholder="your@email.com">
                <button type="submit">Get updates</button>
            </form> 
        </div>

        <aside class="home-highlight">
            <span class="highlight-eyebrow">Highlighted work</span>
            <a class="highlight-card" href="https://echo.fulcrum.inc/">
                <span class="highlight-fig">
                    {% include echo/hero.html %}
                </span>
                <span class="highlight-title">Introducing Echo, a writing model</span>
            </a>
        </aside>
    </div>
</div>
