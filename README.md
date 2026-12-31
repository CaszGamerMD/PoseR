# Pose Roll

[Open the pose picker](https://caszgamermd.github.io/PoseR/)

[Open the outfit picker](https://caszgamermd.github.io/PoseR/#outfits)

The female collection has 203 sheets (103 Meloni, 98 Ratstorm and 2 shared) across Dress, Skirt, Shirt only, Suit, Accessories only, Pants, Shorts, Swimwear and Loungewear. [Batch 1](https://caszgamermd.github.io/PoseR/#batch1) contains 122 references. Shared looks appear under both wardrobes. [Batch 2](https://caszgamermd.github.io/PoseR/#batch2) contains 52 new references. Filter by collection, wardrobe, style and color together. Suits include battle armor and jumpsuits and the accessories are footwear. Male is reserved for a future collection. Unseen back views and details were interpreted from the source art.

Search by name or description. When a coordinating outfit is available, the partner button opens it and clears narrower filters. Select a thumbnail or roll within your filters. Color filtering includes accents. Sorting by color uses the primary color. Save the front and back sheet as a PNG or copy the editable outfit prompt. Copy pose + outfit includes your current pose, so you can switch tabs without losing your selection.

## Poses

Choose **Human** or **Animal**. Each mode keeps a separate shuffle, recent poses and names.

**Animal** includes 53 cat references. Choose 1 (12 poses), 2 (11), 3 (12), or 4+ (18). Groups include 12 poses for four cats, two each for five and six, and one each for seven and eight. Select Any to shuffle across group sizes.

**Human** has 151 poses. Choose Solo (49 references), Duo (36 references), Trio (36 references), or Group (30 references). Roll for a new pose or press Space. Each category shuffles independently and cycles through every reference before repeating.

For duos, the blue figure is A and the orange figure is B. For trios, A is red, B is blue, and C is yellow. For Group, choose Any or select 4, 5, 6, 7 or 8 people. Each human group size has six poses. Group roles A through H use red, blue, yellow, green, pink, orange, cyan and gray in that order. Enter names to customize the prompt. Purple outlines indicate props. Edit the wording before copying, or save the individual reference as a PNG.

Recent poses and names stay in the current tab until you reload. The picker runs entirely in your browser. To use it offline, save the raw index.html, batch1.js and batch2.js in the same folder and open index.html locally.

## Outfit Exploration coverage

The first ten [gallery](https://www.deviantart.com/melonimusic/gallery/104985114/outfit-exploration) titles were matched to saved artwork. Check designs visually before adding further references, since gallery order can change.

- The two poolside butterfly scenes share Butterfly Pool. Whiskered Feline Surprise reuses Melon Slice and AcidMelons.
- Candy Comet and Solar Tide had one look each in the picker. Candy Comet Flares and Solar Tide Cargo cover their partners.
- Ember Alloy includes Rider and Road. Lunar Embrace includes Lunar Eclipse and Lunar Orbit. Emberveil Kiss includes Autumn and Dusk.
- Honeycomb Lounge and Prism Rush each have one sheet.

## Updating the catalog

GitHub Pages serves the root of main. The page includes the original artwork and prompts. Keep batch1.js and batch2.js alongside it for the additional collections. Search for `const extra` in index.html for an example of adding a reference. Set count to the exact number of subjects, from 1 through 8. Add `animal: true` to a cat reference. Each button turns on once it has a reference. Use relative image paths and keep any new external files beside the HTML for offline use.