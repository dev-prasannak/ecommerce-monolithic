#!/usr/bin/env node
// Formats only code files (.js, .jsx, .ts, .tsx, .mjs, .cjs) in the project.
// Skips JSON, .env, .gitignore, jest config, lock files and dependency/build folders.

import { readFile, writeFile, readdir } from "node:fs/promises";
import path from "node:path";
import prettier from "prettier";

const ROOT = process.cwd();
const CHECK_ONLY = process.argv.includes("--check");

const CODE_EXTENSIONS = new Set([
    ".js",
    ".jsx",
    ".ts",
    ".tsx",
    ".mjs",
    ".cjs",
    ".mts",
    ".cts"
]);

const IGNORED_DIRS = new Set([
    "node_modules",
    ".git",
    "dist",
    "build",
    "coverage",
    ".next",
    "out",
    ".turbo",
    ".cache"
]);

const IGNORED_FILE_PATTERNS = [
    /^jest\.config\./,
    /^\.env/,
    /^\.gitignore$/,
    /^package(-lock)?\.json$/
];

// Spacing standard: 4 spaces, double quotes, semicolons, no trailing commas.
const PRETTIER_OPTIONS = {
    useTabs: false,
    tabWidth: 4,
    semi: true,
    singleQuote: false,
    trailingComma: "none",
    printWidth: 80,
    bracketSpacing: true,
    arrowParens: "always",
    endOfLine: "lf"
};

// One empty line at the end of every file.
const TRAILING_BLANK_LINES = 1;

function isCodeFile(fileName) {
    if (IGNORED_FILE_PATTERNS.some((pattern) => pattern.test(fileName))) {
        return false;
    }
    return CODE_EXTENSIONS.has(path.extname(fileName));
}

async function collectCodeFiles(dir) {
    const entries = await readdir(dir, { withFileTypes: true });
    const files = [];

    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);

        if (entry.isDirectory()) {
            if (!IGNORED_DIRS.has(entry.name)) {
                files.push(...(await collectCodeFiles(fullPath)));
            }
        } else if (entry.isFile() && isCodeFile(entry.name)) {
            files.push(fullPath);
        }
    }

    return files;
}

function applyEndOfFileSpacing(code) {
    return code.replace(/\s+$/, "") + "\n" + "\n".repeat(TRAILING_BLANK_LINES);
}

async function formatFile(filePath) {
    const original = await readFile(filePath, "utf8");

    if (!original.trim()) {
        return false;
    }

    const formatted = applyEndOfFileSpacing(
        await prettier.format(original, {
            ...PRETTIER_OPTIONS,
            filepath: filePath
        })
    );

    if (formatted === original) {
        return false;
    }

    if (!CHECK_ONLY) {
        await writeFile(filePath, formatted, "utf8");
    }

    return true;
}

async function main() {
    const files = await collectCodeFiles(ROOT);

    let changedCount = 0;
    let failedCount = 0;

    for (const filePath of files) {
        const relativePath = path.relative(ROOT, filePath);

        try {
            if (await formatFile(filePath)) {
                changedCount++;
                console.log(
                    `${CHECK_ONLY ? "needs formatting" : "formatted"}: ${relativePath}`
                );
            }
        } catch (error) {
            failedCount++;
            const reason = error.message.split("\n")[0];
            console.error(`failed: ${relativePath} -> ${reason}`);
        }
    }

    console.log(
        `\nChecked ${files.length} code file(s), ${changedCount} ${
            CHECK_ONLY ? "need" : "changed"
        }, ${failedCount} failed.`
    );

    if (failedCount > 0 || (CHECK_ONLY && changedCount > 0)) {
        process.exitCode = 1;
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});

