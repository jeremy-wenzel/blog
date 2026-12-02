import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import test from "node:test";

import { sortMarkdownPostsByDate } from "../src/utils/blogMetadata.ts";

const worktreePath = fileURLToPath(new URL("../", import.meta.url));
const buildOutDir = join(worktreePath, ".test-builds", "blog-listing-pages");
const blogPostsPath = join(worktreePath, "src", "pages", "blog");
const blogPostFiles = readdirSync(blogPostsPath).filter((file) => file.endsWith(".md"));
const draftSlug = "notes-on-feeling-good";
const noMetadataPageName = "blog-card-no-metadata-test";
const noMetadataPagePath = join(worktreePath, "src", "pages", `${noMetadataPageName}.astro`);

writeFileSync(noMetadataPagePath, `---
import BlogCard from "../components/BlogCard.astro";

const post = {
  frontmatter: {
    title: "Rendered title",
  },
  rawContent: "",
  url: "/blog/rendered-route",
};
---

<BlogCard post={post} />
`);

let noMetadataHtml;
let indexHtml;
let archiveHtml;
let draftPostHtml;

try {
  rmSync(buildOutDir, { force: true, recursive: true });
  execFileSync("npm", ["exec", "--", "astro", "build", "--outDir", buildOutDir], {
    cwd: worktreePath,
    stdio: "pipe",
  });

  noMetadataHtml = readFileSync(join(buildOutDir, noMetadataPageName, "index.html"), "utf8");
  indexHtml = readFileSync(join(buildOutDir, "index.html"), "utf8");
  archiveHtml = readFileSync(join(buildOutDir, "blog", "index.html"), "utf8");
  draftPostHtml = readFileSync(join(buildOutDir, "blog", draftSlug, "index.html"), "utf8");
} finally {
  rmSync(noMetadataPagePath, { force: true });
  rmSync(buildOutDir, { force: true, recursive: true });
}

function countBlogCards(source) {
  return source.match(/data-blog-card(?=[\s>])/g)?.length ?? 0;
}

function decodeHtmlEntities(value) {
  return value
    ?.replaceAll("&quot;", '"')
    ?.replaceAll("&#39;", "'")
    ?.replaceAll("&amp;", "&")
    ?.replaceAll("&lt;", "<")
    ?.replaceAll("&gt;", ">");
}

function parseFrontmatterValue(frontmatter, key) {
  const match = frontmatter.match(new RegExp(`^${key}:\\s*(.+)$`, "m"));
  return match?.[1]?.trim().replace(/^['"](.*)['"]$/, "$1");
}

function readMarkdownPosts() {
  return blogPostFiles.map((file) => {
    const source = readFileSync(join(blogPostsPath, file), "utf8");
    const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    const frontmatter = match?.[1] ?? "";
    const rawContent = match?.[2] ?? "";

    return {
      frontmatter: {
        date: parseFrontmatterValue(frontmatter, "date"),
        draft: parseFrontmatterValue(frontmatter, "draft") === "true",
        title: parseFrontmatterValue(frontmatter, "title"),
      },
      rawContent,
      url: `/blog/${file.replace(/\.md$/, "")}`,
    };
  });
}

function extractBlogCards(source) {
  return Array.from(
    source.matchAll(/<article class="blog-card"[^>]*data-blog-card[^>]*>([\s\S]*?)<\/article>/g),
    ([cardHtml]) => {
      const titleAndLinkMatch = cardHtml.match(
        /<h2 class="blog-card__title"[\s\S]*?<a href="([^"]+)"[^>]*>\s*([^<]+?)\s*<\/a>/,
      );
      const eyebrowMatch = cardHtml.match(/<div class="blog-card__eyebrow"[^>]*>\s*([^<]+?)\s*<\/div>/);

      return {
        eyebrow: eyebrowMatch?.[1],
        href: titleAndLinkMatch?.[1],
        title: decodeHtmlEntities(titleAndLinkMatch?.[2]),
      };
    },
  );
}

test("dashboard shows the newest three published posts and navigation", () => {
  const expected = sortMarkdownPostsByDate(readMarkdownPosts()).filter(post => !post.frontmatter.draft).slice(0, 3);
  assert.match(indexHtml, /Latest Writing/i);
  assert.match(indexHtml, /data-blog-list="latest"/);
  const list = indexHtml.match(/<ul class="writing-list"[^>]*>([\s\S]*?)<\/ul>/)?.[1] ?? "";
  const routes = Array.from(list.matchAll(/<h3[^>]*><a href="([^"]+)"/g), match => match[1]);
  assert.deepEqual(routes, expected.map(post => post.url));
  for (const route of ["/blog/", "/projects/", "/now/", "/about/"]) assert.ok(indexHtml.includes('href="' + route + '"'));
  assert.doesNotMatch(indexHtml, /GitHub Activity|Latest on X|ghchart\.rshah\.org/);
  assert.match(indexHtml, /Beyond the Code/);
  assert.equal((indexHtml.match(/data-interest-icon=/g) ?? []).length, 5);
  assert.doesNotMatch(list, /article-symbol/);
  assert.doesNotMatch(list, /Notes on feeling good/i);
});

test("blog archive renders the full vertical list with metadata and excerpt fallbacks", () => {
  const expectedArchiveCount = readMarkdownPosts().filter((post) => !post.frontmatter.draft).length;

  assert.match(archiveHtml, /data-blog-card-list="vertical"/);
  assert.doesNotMatch(archiveHtml, /row g-4/);
  assert.doesNotMatch(archiveHtml, /col-12 col-md-6 col-xl-4/);
  assert.equal(countBlogCards(archiveHtml), expectedArchiveCount);
  assert.doesNotMatch(archiveHtml, /blog-card__eyebrow|cat \/blog\//);
  assert.match(archiveHtml, /data-filter-tag="Engineering"/);
  assert.match(archiveHtml, /id="archive-search"/);
  assert.match(archiveHtml, /id="archive-pagination"/);
  assert.match(archiveHtml, /blog-card__tags/);
  assert.match(archiveHtml, /Jan 27, 2024/);
  assert.match(archiveHtml, /min read/);
  assert.match(archiveHtml, /While testing some functionality with AlarmKit/i);
  assert.doesNotMatch(archiveHtml, /Notes on feeling good/i);

  const azureIndex = archiveHtml.indexOf("Azure Function HTTP authentication with Managed Identities");
  const alarmKitIndex = archiveHtml.indexOf("AlarmKit simulator bugs");

  assert.notEqual(azureIndex, -1);
  assert.notEqual(alarmKitIndex, -1);
  assert.ok(azureIndex < alarmKitIndex, "expected newest dated post to appear before undated posts");
});

test("BlogCard omits an empty metadata wrapper when no metadata is available", () => {
  assert.doesNotMatch(noMetadataHtml, /<div class="blog-card__meta"/);
});

test("draft markdown route is guarded in production output", () => {
  assert.doesNotMatch(draftPostHtml, /Notes on feeling good/i);
  assert.doesNotMatch(draftPostHtml, /Here is a list of things that help me feel good/i);
});
