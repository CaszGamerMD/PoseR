# Pose Roll

[Open the pose picker](https://caszgamermd.github.io/PoseR/)

Choose Solo (49 references), Duo (36 references), Trio (36 references), or Group (30 references). Roll for a new pose or press Space. Each category shuffles independently and cycles through every reference before repeating.

For duos, the blue figure is A and the orange figure is B. For trios, A is red, B is blue, and C is yellow. For Group, choose Any or select 4, 5, 6, 7 or 8 people. Each size has six poses. Group roles A through H use red, blue, yellow, green, pink, orange, cyan and gray in that order. Enter names to customize the prompt. Purple outlines indicate props. Edit the wording before copying, or save the individual reference as a PNG.

Recent poses and names stay in the current tab until you reload. The picker runs entirely in your browser. To use it offline, download the raw index.html and open it locally.

## Updating the catalog

GitHub Pages serves the root of main. The page contains its own artwork and prompts. Search for `const extra` in index.html for an example of adding a reference. Set count to the exact number of people, from 1 through 8. Each button turns on once it has a reference. Use relative image paths and keep any new external files beside the HTML for offline use.