---
name: Docker Compose maker
num: 3566
shelf: everyday
code: T1466
section: web-servers
title: "Docker Compose maker: convert docker run to docker-compose.yml"
summary: "Paste a docker run command and get a docker-compose.yml service, then add more services with a small form. Copy or download the file. It only rewrites text and never runs anything."
status: live
ads: false
order: 3566
icon: convert
works: offline
updated: 2026-12-07
related: [config-converter, cron-explainer, curl-converter]
sources:
  - "docker run options: Docker CLI reference, docs.docker.com/reference/cli/docker/container/run (checked 2026-12-07). Compose file keys: the Compose Specification, compose-spec.io (checked 2026-12-07). Check the official docs for your Docker and Compose versions."
flow:
  - { icon: pencil, label: "Paste" }
  - { icon: convert, label: "Convert" }
  - { icon: table, label: "Add more" }
  - { icon: copy, label: "Copy" }
---

## What it does

A `docker run` command is handy for one container, but long commands are hard to read, repeat and share. A Compose file lists the same settings in a tidy docker-compose.yml, so you can start everything with one `docker compose up`. This tool reads your command and writes the matching service.

It understands port, volume, environment, env-file, restart, network, working directory, user, name, entrypoint and hostname options, quotes, and commands split over several lines with a backslash. Options with no Compose twin, such as `--rm`, are listed as warnings so nothing is silently lost. The tool only rewrites text and never runs Docker. Related tools: [[config-converter]] turns YAML into JSON and back, [[cron-explainer]] explains scheduled jobs, and [[curl-converter]] helps when you test the service's web address.

## How to use it

1. Paste your `docker run` command in the first box. The YAML appears below at once.
2. Read any warnings under the box for options that were not converted.
3. To build a file with several services, press **Keep this service and add another**, then paste the next command, or use the form to add a service by hand.
4. Press **Copy** or **Download** to get docker-compose.yml.

## What each setting does

- **Ports**: `-p 8080:80` publishes container port 80 on your port 8080.
- **Volumes**: `-v data:/var/lib/x` is a named volume and is also declared at the top of the file; `-v ./site:/x` is a folder on your computer.
- **Environment and env-file**: `-e NAME=value` and `--env-file .env`.
- **Restart**: `no`, `always`, `unless-stopped` or `on-failure`.
- **Network**: a named network is declared as external, meaning it must already exist (`docker network create`). `host` becomes network_mode.
- **Command**: anything after the image name.

## Worked example

Paste: `docker run -d --name web -p 8080:80 -v site:/usr/share/nginx/html -e MODE=prod --restart unless-stopped nginx:1.27`

You get a service named web using image nginx:1.27, with ports "8080:80", the volume site:/usr/share/nginx/html, the environment entry MODE=prod and restart unless-stopped. Because site is a named volume, a volumes section at the bottom declares it. The `-d` flag is dropped because Compose runs detached when you use `docker compose up -d`.

## FAQs

**Does it run my command?** No. It only reads the text and writes YAML.

**Why are some options missing?** Only common options are converted. Others are listed as warnings so you can add them by hand using the Compose documentation.

**Why is my network marked external?** A docker run command expects the network to exist already. Remove the external lines if you want Compose to create it.

**Is it safe to paste passwords?** Nothing leaves your browser, but avoid committing real secrets to a shared repository; use an env file instead.
