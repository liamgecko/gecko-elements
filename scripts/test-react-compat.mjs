import { spawnSync } from "node:child_process";
import {
  mkdtemp,
  cp,
  readFile,
  writeFile,
  readdir,
  rm,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { checkPackedElements } from "./check-packed-elements.mjs";
import { checkElementsTreeShaking } from "./check-elements-tree-shaking.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const versions = {
  18: { react: "18.3.1", dom: "18.3.1", types: "18.3.31", domTypes: "18.3.7" },
  19: { react: "19.2.5", dom: "19.2.5", types: "19.2.18", domTypes: "19.2.3" },
};
const cssMode = process.env.ELEMENTS_CSS_MODE ?? "compiled";
assert(["compiled", "tailwind"].includes(cssMode));
const requested = process.argv.slice(2);
const matrix = requested.length ? requested : Object.keys(versions);
for (const major of matrix)
  assert(versions[major], `Unsupported test version ${major}`);
function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
    env: process.env,
  });
  assert.equal(result.status, 0, `${command} ${args.join(" ")} failed`);
}
const scratch = await mkdtemp(path.join(tmpdir(), "gecko-react-compat-"));
console.log(`Compatibility artifacts (${cssMode} CSS): ${scratch}`);
let passed = false;
try {
  if (process.env.ELEMENTS_PACKAGE_TARBALL) {
    await cp(
      path.resolve(process.env.ELEMENTS_PACKAGE_TARBALL),
      path.join(scratch, "elements.tgz"),
    );
  } else {
    run(
      "npm",
      [
        "pack",
        "--workspace",
        "@geckolabs/elements",
        "--pack-destination",
        scratch,
        "--quiet",
      ],
      root,
    );
  }
  const tarball = (await readdir(scratch)).find((name) =>
    name.endsWith(".tgz"),
  );
  for (const major of matrix) {
    const version = versions[major];
    const fixture = path.join(scratch, `react-${major}`);
    await cp(path.join(root, "tests/react-compat"), fixture, {
      recursive: true,
    });
    const manifest = JSON.parse(
      await readFile(path.join(fixture, "package.json")),
    );
    manifest.dependencies = {
      "@geckolabs/elements": `file:../${tarball}`,
      react: version.react,
      "react-dom": version.dom,
      "react-is": version.react,
    };
    if (cssMode === "compiled")
      delete manifest.devDependencies["@tailwindcss/vite"];
    manifest.devDependencies["@types/react"] = version.types;
    manifest.devDependencies["@types/react-dom"] = version.domTypes;
    await writeFile(
      path.join(fixture, "package.json"),
      JSON.stringify(manifest, null, 2),
    );
    const mainPath = path.join(fixture, "main.tsx");
    if (cssMode === "tailwind") {
      const configPath = path.join(fixture, "vite.config.ts");
      const config = await readFile(configPath, "utf8");
      await writeFile(
        configPath,
        'import tailwindcss from "@tailwindcss/vite";\n' +
          config.replace(
            "plugins: [react()]",
            "plugins: [react(), tailwindcss()]",
          ),
      );
      await writeFile(
        mainPath,
        (await readFile(mainPath, "utf8")).replace(
          "@geckolabs/elements/globals.css",
          "./tailwind.css",
        ),
      );
      await writeFile(
        path.join(fixture, "tailwind.css"),
        '@import "@geckolabs/elements/tailwind.css";\n@source "./*.tsx";\n',
      );
    }
    console.log(`\nTesting React ${version.react}`);
    run(
      "npm",
      ["install", "--ignore-scripts", "--no-audit", "--no-fund"],
      fixture,
    );
    run(
      "npm",
      ["ls", "react", "react-dom", "@hugeicons/core-free-icons"],
      fixture,
    );
    const installed = path.join(fixture, "node_modules/@geckolabs/elements");
    await checkPackedElements(installed);
    const files = await readdir(path.join(installed, "dist/components"), {
      recursive: true,
    });
    const imports = files
      .filter((name) => name.endsWith(".js"))
      .sort()
      .map(
        (name) =>
          `@geckolabs/elements/components/${name.replace(/\.js$/, "").replace(/\/index$/, "")}`,
      );
    // Every compiled component module is loaded, even those not rendered by
    // the interaction fixture. No monorepo aliases or hoisted React are used.
    await writeFile(
      path.join(fixture, "exports.tsx"),
      imports
        .map(
          (name, i) => `import * as module${i} from ${JSON.stringify(name)};`,
        )
        .join("\n") +
        `\n(globalThis as unknown as {compatModules: unknown[]}).compatModules = [${imports.map((_, i) => `module${i}`).join(",")}];\n`,
    );
    await writeFile(
      path.join(fixture, "component-imports.json"),
      JSON.stringify(imports),
    );

    run(path.join(fixture, "node_modules/.bin/tsc"), ["--noEmit"], fixture);
    run(path.join(fixture, "node_modules/.bin/vite"), ["build"], fixture);
    if (major === "19" && cssMode === "compiled")
      await checkElementsTreeShaking(fixture);
    const { createServer, preview } = await import(
      pathToFileURL(path.join(fixture, "node_modules/vite/dist/node/index.js"))
    );
    // Development mode preserves React warnings; production mode verifies the
    // actual built artifact and production JSX runtime separately.
    for (const mode of ["development", "production"]) {
      const server =
        mode === "development"
          ? await createServer({
              root: fixture,
              server: { host: "127.0.0.1", port: 0 },
            })
          : await preview({
              root: fixture,
              preview: { host: "127.0.0.1", port: 0 },
            });
      if (mode === "development") await server.listen();
      const url = server.resolvedUrls.local[0];
      const browser = await chromium.launch(
        process.env.PLAYWRIGHT_CHANNEL
          ? { channel: process.env.PLAYWRIGHT_CHANNEL }
          : {},
      );
      try {
        const page = await browser.newPage({
          viewport: { width: 1280, height: 1000 },
          reducedMotion: "reduce",
        });
        const errors = [];
        page.on("response", (response) => {
          if (response.status() >= 400)
            errors.push(`${response.status()} ${response.url()}`);
        });
        page.on(
          "pageerror",
          (error) => (errors.push(error.message), console.error(error.message)),
        );
        page.on("console", (message) => {
          if (message.type() === "error" || message.type() === "warning")
            errors.push(message.text());
        });
        const fontRequests = [];
        page.on("request", (request) => {
          if (/fonts\.(googleapis|gstatic)\.com/.test(request.url()))
            fontRequests.push(request.url());
        });
        console.log(`Browser checks: React ${major} ${mode}`);
        await page.goto(url);
        await page
          .getByRole("heading", { name: `React ${version.react}` })
          .waitFor();
        await page.evaluate(async () => {
          await document.fonts.load('400 14px "Satoshi-Gecko"');
          await document.fonts.load('400 14px "Geist Mono"');
          await document.fonts.ready;
        });
        assert(
          await page.evaluate(
            () =>
              document.fonts.check('400 14px "Satoshi-Gecko"') &&
              document.fonts.check('400 14px "Geist Mono"'),
          ),
        );
        assert.deepEqual(fontRequests, [], "Fonts must be self-hosted");
        const button = page.getByRole("button", { name: "Save", exact: true });
        await button.evaluate((el) =>
          el.setAttribute("data-testid", "style-probe"),
        );
        const lightBackground = await button.evaluate(
          (el) => getComputedStyle(el).backgroundColor,
        );
        assert(!["rgba(0, 0, 0, 0)", "transparent"].includes(lightBackground));
        await page.evaluate(() =>
          document.documentElement.classList.add("dark"),
        );
        await page.waitForFunction(
          (before) =>
            getComputedStyle(
              document.querySelector('button[data-testid="style-probe"]'),
            ).backgroundColor !== before,
          lightBackground,
        );
        await page.evaluate(() =>
          document.documentElement.classList.remove("dark"),
        );
        if (cssMode === "tailwind")
          assert.equal(
            await page
              .getByTestId("consumer-utility")
              .evaluate((el) => getComputedStyle(el).paddingLeft),
            "37px",
          );
        await page
          .getByRole("button", { name: "Focus name", exact: true })
          .click();
        assert(
          await page
            .getByLabel("Name", { exact: true })
            .evaluate((el) => document.activeElement === el),
        );
        await page.waitForFunction(
          () =>
            document.querySelectorAll(".recharts-bar-rectangle").length === 2,
        );
        await page.getByLabel("Name", { exact: true }).fill("Gecko");
        assert.equal(
          await page.getByTestId("name-value").textContent(),
          "Gecko",
        );
        await page.getByRole("button", { name: "Save", exact: true }).click();
        assert.equal(await page.evaluate(() => window.compat.calls), 1);
        await page.getByRole("button", { name: "Saving", exact: true }).focus();
        await page.keyboard.press("Enter");
        assert.equal(await page.evaluate(() => window.compat.calls), 1);
        await page.getByRole("checkbox", { name: "Enabled" }).check();
        await page.getByRole("switch", { name: "Notifications" }).click();
        assert.equal(
          await page.getByRole("switch").getAttribute("aria-checked"),
          "true",
        );
        await page.getByRole("button", { name: "Open dialog" }).click();
        await page.getByRole("dialog", { name: "Profile" }).waitFor();
        await page.getByLabel("Dialog name").fill("Updated");
        await page.keyboard.press("Escape");
        await page.getByRole("dialog").waitFor({ state: "hidden" });
        await page.waitForFunction(
          () => document.activeElement === window.compat.refs["dialog-trigger"],
        );
        await page
          .getByRole("combobox", { name: "Fruit", exact: true })
          .click();
        await page.getByRole("option", { name: "Banana" }).click();
        assert.equal(
          await page.getByTestId("selected").textContent(),
          "Banana",
        );
        await page.getByRole("combobox", { name: "Find fruit" }).fill("Cher");
        await page.getByRole("option", { name: "Cherry" }).click();
        assert.equal(await page.getByTestId("combo").textContent(), "Cherry");
        await page
          .getByRole("button", { name: "Actions", exact: true })
          .click();
        const availability = page.getByRole("menuitemcheckbox", { name: "Available" });
        await availability.click();
        assert.equal(await availability.getAttribute("aria-checked"), "true");
        await availability.press("Space");
        assert.equal(await availability.getAttribute("aria-checked"), "false");
        const releaseNotes = page.getByRole("menuitem", { name: "Release notes New updates" });
        assert.equal(await releaseNotes.getAttribute("href"), "#release-notes");
        assert.equal(await releaseNotes.locator('[data-slot="dropdown-menu-unread-indicator"]').count(), 1);
        await page.getByRole("menuitem", { name: "Notify" }).click();
        await page.getByText("Action completed", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Jump to message" }).click();
        await page.waitForFunction(
          () =>
            window.compat.refs.viewport.scrollTop > 0 &&
            window.compat.refs.viewport.scrollTop < 1000,
        );
        await page.waitForFunction(() =>
          document
            .querySelector('[data-testid="visible-messages"]')
            .textContent.includes("message-4"),
        );
        const anchorBefore = await page.evaluate(
          () =>
            window.compat.refs.item.getBoundingClientRect().top -
            window.compat.refs.viewport.getBoundingClientRect().top,
        );
        await page.getByRole("button", { name: "Prepend message" }).click();
        await page.waitForFunction(
          (before) =>
            Math.abs(
              window.compat.refs.item.getBoundingClientRect().top -
                window.compat.refs.viewport.getBoundingClientRect().top -
                before,
            ) < 2,
          anchorBefore,
        );
        await page.getByRole("button", { name: "Latest message" }).click();
        await page.getByRole("button", { name: "Append message" }).click();
        await page.waitForFunction(() => {
          const el = window.compat.refs.viewport;
          return Math.abs(el.scrollHeight - el.clientHeight - el.scrollTop) < 2;
        });
        await page.waitForFunction(() =>
          window.compat.refs["scroll-button"].hasAttribute("inert"),
        );
        const expected = [
          "button",
          "textarea",
          "search",
          "file",
          "checkbox",
          "switch",
          "dialog-trigger",
          "select",
          "combobox",
          "menu-trigger",
          "scroller",
          "viewport",
          "content",
          "item",
          "scroll-button",
        ];
        assert.deepEqual(
          await page.evaluate(
            (names) =>
              names.filter(
                (name) => !(window.compat.refs[name] instanceof Element),
              ),
            expected,
          ),
          [],
        );
        assert(
          await page
            .getByTestId("collapsed-action")
            .evaluate((el) => Boolean(el.closest("[inert]"))),
        );
        const cleanupsBefore = await page.evaluate(
          () => window.compat.cleanups,
        );
        await page.evaluate(() => window.compat.unmount());
        assert.equal(
          await page.evaluate(() => window.compat.cleanups),
          cleanupsBefore + 1,
        );
        assert.deepEqual(
          await page.evaluate(() =>
            Object.keys(window.compat.refs).filter(
              (name) => window.compat.refs[name] !== null,
            ),
          ),
          [],
        );
        const scheduleUrl = new URL(url);
        scheduleUrl.searchParams.set("schedule", "");
        await page.goto(scheduleUrl.href);
        const schedule = page.getByTestId("calendar-schedule");
        const agenda = schedule.getByRole("complementary", {
          name: "Day agenda",
        });
        const grid = schedule.getByRole("grid");
        const collapseAgenda = agenda.getByRole("button", {
          name: "Collapse agenda",
        });
        const expandAgenda = agenda.getByRole("button", {
          name: "Expand agenda",
        });

        await agenda.getByRole("heading", { name: "In progress" }).waitFor();
        await agenda.getByRole("button", { name: /Ongoing send/ }).waitFor();
        const more = grid
          .locator('[data-day="2026-12-08"]')
          .getByRole("button", { name: /2 more on/ });
        await more.waitFor();
        assert.equal(
          await grid
            .locator('[data-day="2026-12-14"]')
            .getByRole("button", { name: /more on/ })
            .count(),
          0,
        );
        await grid
          .locator('[data-day="2026-12-15"]')
          .getByRole("button", { name: /1 more on/ })
          .waitFor();
        await grid
          .locator('[data-day="2026-12-16"]')
          .getByRole("button", { name: /2 more on/ })
          .waitFor();

        const expandedGrid = await grid.boundingBox();
        await collapseAgenda.hover();
        await page
          .locator('[data-slot="tooltip-content"]')
          .filter({ hasText: "Collapse agenda" })
          .waitFor();
        const openToggle = await collapseAgenda.boundingBox();
        await collapseAgenda.click();
        await expandAgenda.waitFor();
        const closedToggle = await expandAgenda.boundingBox();
        assert.equal(closedToggle.x, openToggle.x);
        assert.equal(closedToggle.y, openToggle.y);
        assert.equal(await expandAgenda.getAttribute("aria-expanded"), "false");
        const collapsedGrid = await grid.boundingBox();
        assert(collapsedGrid.width > expandedGrid.width);
        assert(
          (await agenda.boundingBox()).y < collapsedGrid.y + collapsedGrid.height,
        );
        assert(
          await expandAgenda.evaluate((el) => el === document.activeElement),
        );

        await more.click();
        await agenda.getByRole("button", { name: /Review at 18:00/ }).waitFor();
        await collapseAgenda.click();
        await page.getByRole("button", { name: "Select 4 January" }).click();
        await schedule
          .getByRole("heading", { name: "January 2027", exact: true })
          .waitFor();
        assert.equal(
          await grid
            .locator('[data-day="2027-01-04"]')
            .getAttribute("aria-selected"),
          "true",
        );
        await expandAgenda.click();
        await agenda.getByRole("button", { name: /11:45.*Intake support/ }).waitFor();
        await collapseAgenda.click();

        const segments = grid.getByRole("button", {
          name: "Intake support, Scheduled",
        });
        assert.equal(await segments.count(), 2);
        assert.equal(
          await grid
            .locator(
              '[data-day="2027-01-05"] [data-slot="calendar-schedule-entry"]',
            )
            .count(),
          0,
        );
        const restingFill = await segments.last().evaluate(
          (el) => getComputedStyle(el).backgroundColor,
        );
        const startDay = grid.locator('[data-day="2026-12-29"]');
        const laterDay = grid.locator('[data-day="2027-01-01"]');
        const dayBackground = (el) => getComputedStyle(el).backgroundColor;
        const startBackground = await startDay.evaluate(dayBackground);
        const laterBackground = await laterDay.evaluate(dayBackground);
        const barBounds = await segments.first().boundingBox();
        const dayBounds = await laterDay.boundingBox();
        await segments.first().hover({
          position: {
            x: dayBounds.x + dayBounds.width / 2 - barBounds.x,
            y: barBounds.height / 2,
          },
        });
        assert.equal(await startDay.evaluate(dayBackground), startBackground);
        assert.notEqual(await laterDay.evaluate(dayBackground), laterBackground);
        await segments.last().evaluate(async (el) => {
          await Promise.all(el.getAnimations().map((animation) => animation.finished));
        });
        assert.notEqual(
          await segments.last().evaluate((el) => getComputedStyle(el).backgroundColor),
          restingFill,
        );
        assert.deepEqual(
          await segments.evaluateAll((items) =>
            items.map((item) => [item.style.gridRow, item.dataset.highlighted]),
          ),
          [
            ["2", "true"],
            ["2", "true"],
          ],
        );
        await segments.last().click();
        await agenda.getByRole("heading", { name: "Intake support" }).waitFor();
        await agenda.getByText("Starts", { exact: true }).waitFor();
        await agenda.getByText("Ends", { exact: true }).waitFor();
        await agenda.getByText("Training centre", { exact: true }).waitFor();
        await agenda.getByText("0", { exact: true }).waitFor();
        assert.equal(
          await agenda
            .getByRole("link", { name: "Open record" })
            .getAttribute("href"),
          "#intake-support",
        );
        const footer = agenda.locator("footer");
        const viewport = agenda.locator('[data-slot="scroll-area-viewport"]');
        const footerBefore = await footer.boundingBox();
        const title = agenda.getByRole("heading", { name: "Intake support" });
        const headingBefore = await title.boundingBox();
        const scrolled = await viewport.evaluate((el) => {
          el.scrollTop = el.scrollHeight;
          return { top: el.scrollTop, overflows: el.scrollHeight > el.clientHeight };
        });
        assert(scrolled.overflows && scrolled.top > 0);
        const footerAfter = await footer.boundingBox();
        assert.deepEqual(footerAfter, footerBefore);
        assert.deepEqual(await title.boundingBox(), headingBefore);
        const actionBounds = await footer.getByRole("link", { name: "Open record" }).boundingBox();
        assert.equal(footerAfter.x + footerAfter.width - actionBounds.x - actionBounds.width, 12);
        assert.equal(
          await agenda
            .locator('[data-slot="badge"]')
            .evaluate((el) => getComputedStyle(el).fontSize),
          "10px",
        );
        await collapseAgenda.click();
        await expandAgenda.click();
        await agenda.getByRole("heading", { name: "Intake support" }).waitFor();

        assert.deepEqual(
          errors,
          [],
          `Unexpected ${mode} console output on React ${major}`,
        );
        console.log(
          `PASS React ${version.react} ${mode}: all modules, refs, forms, dialog focus, choices, menu/toast, schedule, scrolling and unmount`,
        );
      } finally {
        await browser.close();
        if (mode === "development") await server.close();
        else await new Promise((resolve) => server.httpServer.close(resolve));
      }
    }
  }
  passed = true;
} finally {
  if (passed && !process.env.KEEP_REACT_COMPAT)
    await rm(scratch, { recursive: true, force: true });
  else console.log(`Kept compatibility artifacts at ${scratch}`);
}
