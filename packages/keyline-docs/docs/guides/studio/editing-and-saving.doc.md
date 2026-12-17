---
title: Guides/Studio/Editing & Saving
---

# Editing & Saving

## Drafts and Save

Every change in Studio goes into a draft first. The preview updates as you type, but
`tokens.json` doesn't change until you press **Save**.

Saving does two things:

1. **Writes `tokens.json`** exactly as you edited it, with no defaults filled in, and
   `$schema` kept first so your editor still validates the file.
2. **Runs the real build**, your own utils included, the same as `keyline build`. Your
   `_generated/` files and types update, so a running `keyline dev` or app picks up the
   change.

The status next to **Save** tells you where you are:

| Status                                        | Meaning                                                                                          |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Unsaved changes                               | The draft differs from `tokens.json`                                                             |
| Fix the problems to save                      | The draft has errors; **Save** stays disabled until they're fixed                                |
| Saving and building…                          | Writing the file and running the build                                                           |
| Saved and built                               | Done                                                                                             |
| Saved, but the build failed; see the problems | `tokens.json` was written, but the build stopped (for example, one of your utils' checks failed) |

Studio can open a `tokens.json` that has errors: it shows them, so you can fix them there.
It won't save one.

## Editing the file by hand at the same time

You can keep `tokens.json` open in your editor while Studio runs.

- **No unsaved edits in Studio:** Studio loads the file whenever it changes on disk.
- **Unsaved edits in Studio:** Studio keeps your draft and shows a banner: _tokens.json
  changed on disk while you had unsaved edits._ Choose **Load it (drops your edits)** to
  take the file's version, or keep editing and save over it.

## Themes

The theme switch in the top bar picks which theme you're editing. Next to it, a label says
where your edits go: **Editing default** edits the top-level values every theme starts
from; **Editing glass** edits the `glass` theme.

From the theme switch you can also:

- **Create a theme** with **New theme…**. It starts with no values of its own, so it looks
  exactly like the default until you change something.
- **Rename** or **Delete** the selected theme. Deleting asks first.

Under a theme, each field shows where its value comes from:

- **Inherited:** the theme doesn't set it, so it shows the default's value. Change it to set
  it in this theme.
- **Set here:** the theme sets its own value. **Reset** removes it, so the field inherits
  again.

Some things can only be changed in the default, because every theme has to produce the same
tokens (see [Themes](/guides/theming/themes)). Under a theme these are read-only, and Studio
says why:

- **Foundations:** the prefix.
- **Color:** which colors and variants exist. Their values can still change per theme.
- **Space**, **Containers** and **Layers**: the whole section. Their values feed media and
  container queries or the stacking order, which can't change per theme.

## Light and dark mode

The sun/moon button switches every preview between light and dark mode. In dark mode, the
label adds **· dark: colors**: palette edits go to the theme's dark colors, while every other
section still edits values for both modes, because dark mode only changes colors (see [Dark Mode](/guides/theming/dark-mode)).

Some previews, such as Roles and Type, can also show light and dark side by side.
