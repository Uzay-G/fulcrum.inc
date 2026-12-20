---
layout: default
title: Writing
permalink: /blog/
---

<div class="page-wrapper post-layout">
    {% include page-nav.html %}
    <div class="post-shell">
    <div class="content">
        <h1>Writing</h1>
        <ul class="posts-list">
        {% for post in site.posts %}
            {% unless post.research or post.hide %}
            <li>
                <a href="{{ post.url | relative_url }}">{{ post.title }}</a>
                <time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%B %-d, %Y" }}</time>
            </li>
            {% endunless %}
        {% endfor %}
        </ul>
    </div>
    </div>
</div>
