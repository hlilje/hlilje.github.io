---
layout: page
permalink: /about
description: "Information about me and this website"
title: About
last_modified_at: "2026-12-30"
---

# {{ page.title }}
{:.h2}

<figure class="profile-picture">
  <img src="/images/profile-picture.webp"
       width="300" height="300" alt="Hampus Liljekvist" class="profile-picture">
</figure>

Hi, I'm Hampus Liljekvist, game developer and amateur music producer interested in creating
compelling virtual experiences (read: video games). By trade a Game Programmer at [Embark Studios](https://www.embark-studios.com/)
in Stockholm, Sweden, with a Master's degree in Computer Science and Engineering from
[KTH Royal Institute of Technology](https://www.kth.se/en).

## Work
{:.h3}

<ol class="work-timeline">
  {% for job in site.data.work %}
  <li>
    <h3 class="h4"><a href="{{ job.url }}">{{ job.employer | escape }}</a></h3>
    <p>{% if job.role %}{{ job.role | escape }}<span class="role-divider"> · </span>{% endif %}<span class="work-dates">{{ job.dates }}</span></p>
    {% if job.projects %}
    <ol class="work-projects">
      {% for project in job.projects %}
      <li>
        <h4 class="h5">{{ project.title | escape }}</h4>
        {{ project.description | markdownify }}
      </li>
      {% endfor %}
    </ol>
    {% else %}
    <ul>
      {% for highlight in job.highlights %}
      <li>{{ highlight | markdownify | remove: '<p>' | remove: '</p>' | strip }}</li>
      {% endfor %}
    </ul>
    {% endif %}
  </li>
  {% endfor %}
</ol>

For a full list of work and work-related projects, check out my
[LinkedIn profile]({{ site.data.links.linkedin.url }}).

## Contact
{:.h3}

You can contact me on [X]({{ site.data.links.x.url }}) or [LinkedIn]({{ site.data.links.linkedin.url }}).

<small>[Last updated <time datetime="{{ page.last_modified_at }}">{{ page.last_modified_at }}</time>]({{ site.data.links.github.url | xml_escape }}/hlilje.github.io)</small>
