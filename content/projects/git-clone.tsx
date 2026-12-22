import type { Story } from "./index";

// The write-up on /projects/git-clone. See index.ts for the fields.
export const story: Story = {
  tagline: "Every repo in a predictable place",
  published: "2026-11-05T16:41:20-08:00",
  searchDescription:
    "Clones any Git URL into ~/code/host/org/repo and prints the path, so cloning a repo and stepping into it is a single command.",
  body: () => (
    <>
      <p>
        Where did I clone that repository? If you work with lots of them, you
        know the question. Maybe it’s in your home directory, maybe in some
        projects folder, maybe wherever you happened to be when you ran{" "}
        <code>git clone</code>.
      </p>
      <p>
        git-clone makes the question go away by putting every repository in a
        predictable place. Give it a repository URL, and it clones the repo into{" "}
        <code>~/code/&lt;host&gt;/&lt;org&gt;/&lt;repo&gt;</code>, creating the
        directories along the way. Everything from GitHub ends up under{" "}
        <code>~/code/github.com</code>, no matter which directory you’re in.
      </p>
      <p>
        It takes a repository however you’d normally write it: an HTTPS URL, an
        SSH address, or a shorthand like <code>github.com/org/repo</code>. When
        the clone is done, it prints the path, so cloning a repo and stepping
        into it is a single command:{" "}
        <code>cd $(git-clone github.com/org/repo)</code>. If a clone fails, it
        removes the directories it created instead of leaving a mess behind.
        And if you’d rather keep your code somewhere else, the{" "}
        <code>GIT_CLONE_ROOT</code> environment variable moves the base
        directory.
      </p>
    </>
  ),
};
