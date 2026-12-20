---
layout: default
title: Research
permalink: /research/
---

<div class="page-wrapper post-layout">
    {% include page-nav.html %}
    <div class="post-shell">
    <div class="content">
        <h1>Research</h1>
        <ul class="posts-list">
        {% for post in site.posts %}
            {% if post.research and post.hide != true %}
            <li>
                <a href="{{ post.url | relative_url }}">{{ post.title }}</a>
                <time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%B %-d, %Y" }}</time>
            </li>
            {% endif %}
        {% endfor %}
        </ul>
    </div>
    </div>
</div>
