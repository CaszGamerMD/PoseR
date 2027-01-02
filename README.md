# Character Roll

[Open the picker](https://caszgamermd.github.io/PoseR/)

[Open the pose picker](https://caszgamermd.github.io/PoseR/#poses)

[Open the outfit picker](https://caszgamermd.github.io/PoseR/#outfits)

[Open the swatches](https://caszgamermd.github.io/PoseR/#swatches)

[Open the batch download](https://caszgamermd.github.io/PoseR/#batch)

[Open the 3D Pose Studio](https://caszgamermd.github.io/PoseR/pose3d.html)

The main page is the random roll. It shows your three active picks: one pose, one outfit and one swatch. Press **Roll unlocked** or roll a single slot. Use **Lock** on a slot to keep that pick while the other slots roll. Set **Pose subjects** to Any or 1 through 8 to roll poses with that many characters (or cats in Animal mode). Set **Outfit** to Women or Men to choose which wardrobe outfit rolls use. Each card links to the search page for that database.

Open **New** to see the newest additions first. Each tile shows its type (Outfit, Pose or Swatch) and the date it was added, and a click opens that item in its own tab. Filter the list by type or by date. The admin panel puts the add date on every new item.

A **Credits / Socials** button at the bottom of every page opens links to the credits (@CaszGamerMD, @Meloni_music, @Rats_0F_Meloni on X) and socials (Meloni on Aethr MusiK and DeviantArt).

**Download ZIP** saves the three active picks as PNG files and includes `selected-options.txt` with the name, details and prompt of each pick. The link at the bottom of the Roll page opens the **Batch** page. There you can search and select items from any type (poses, outfits or swatches) and download them together as one ZIP with a `selected-options.txt` list.

The female collection has 208 sheets (108 Meloni, 98 Ratstorm and 2 shared) across Dress, Skirt, Shirt only, Suit, Accessories, Pants, Shorts, Swimwear and Loungewear. Shared looks appear under both wardrobes. Community outfits appear under the Community wardrobe in both the Female and Male wardrobes. Each one shows its creator credit under the name, and search includes the creator. Filter by wardrobe, style and color together. Suits include battle armor and jumpsuits. The Accessories category holds small add-on pieces such as boots, hats, items and charms that can go with any outfit. The Male tab has 40 Casz outfits (20 Multidimensional and 20 Underground) with footwear. His everyday jeans are excluded so you can choose your own bottoms. Unseen back views and details were interpreted from the source art.

Search by name or description. When a coordinating outfit is available, the partner button opens it and clears narrower filters. Select a thumbnail or roll within your filters to inspect an outfit; use **Set as active outfit** to put it on the Roll page. Color filtering includes accents. Sorting by color uses the primary color. Save the front and back sheet as a PNG or copy the editable outfit prompt. Copy pose + outfit includes your current pose, so you can switch tabs without losing your selection.

## Poses

Choose **Human** or **Animal**. Each mode keeps a separate shuffle, recent poses and names.

**Animal** includes 106 cat references. Choose 1 (24 poses), 2 (22), 3 (24), or 4+ (36). Groups include 24 poses for four cats, four each for five and six, and two each for seven and eight. Select Any to shuffle across group sizes.

**Human** has 302 poses. Choose Solo (98 references), Duo (72 references), Trio (72 references), or Group (60 references). Roll for a new pose or press Space. Each category shuffles independently and cycles through every reference before repeating. Search poses by name, ID or prompt. Use the **Pose subjects** filter in the search box, or the **Subjects** filter in the pose list header, to show only poses with a set number of subjects (Any or 1 through 8). This filter is shared with the **Pose subjects** setting on the Roll page. Click a pose in the list to inspect it; use **Set as active pose** to put it on the Roll page.
For duos, the blue figure is A and the orange figure is B. For trios, A is red, B is blue, and C is yellow. For Group, choose Any or select 4, 5, 6, 7 or 8 people. Each human group size has twelve poses. Group roles A through H use red, blue, yellow, green, pink, orange, cyan and gray in that order. Enter names to customize the prompt. Purple outlines indicate props. Edit the wording before copying, or save the individual reference as a PNG with **Save PNG**. The PNG download makes a full-size copy in the browser and saves it as a file, for built-in and admin-added poses alike.

The additional sculpted mannequin references begin at Solo 50, Duo 37, Trio 37, Group 31 and Cat 54. Include the `studio/` folder when downloading the site for offline use.

Recent poses and names stay in the current tab until you reload. The picker runs entirely in your browser. To use it offline, save the raw index.html, batch1.js, batch2.js, casz.js and additions.js in the same folder and open index.html locally.

## 3D Pose Studio and pending queue

Open the [3D Pose Studio](https://caszgamermd.github.io/PoseR/pose3d.html), or use the **3D Pose** tab on the main site. It shows a 3D mannequin drawn in the browser. Click a joint and drag to rotate it, or choose a joint and move the X, Y and Z sliders. Hold Shift while dragging to twist. Drag empty space to orbit, hold Ctrl (Cmd on a Mac) and scroll to zoom, or use Front, 3/4, Side, Back, Reset view, Zoom − and Zoom +. A plain scroll still scrolls the page. Pose presets include Neutral, Wave, Run, Cheer, Bow, Kick, Dance and Point.

The studio shows a smooth modeled mannequin drawn with soft studio light. It has a shaped chest, waist, hips, hands, fingers and feet, with rounded limb ends and a soft glossy clay finish. Three lights give it soft shading, a sheen and a rim light. When WebGL is not available, a flat 2D mannequin is used instead.

The studio can hold up to 8 dummies in one frame. **Dummies** lists each dummy as A to H. Click a dummy to make it active, then click **+ Add dummy** or **Remove active dummy**. Only the active dummy moves joints. Each dummy gets one smooth clay color: A is studio blue, then coral, mint, violet, amber, rose, lime and cyan. **Move dummy** moves the active dummy left or right, forward or back, up, and turns the whole body. **Reset position** puts it back at the center.

Use **Lock joint** to stop the selected joint from rotating. A locked joint keeps its angle when you drag it, move its sliders, apply a preset, or reset the dummy. Locked joints show a dashed ring. **Undo** or Ctrl+Z (Cmd+Z on a Mac) steps back through the last 80 changes, including joint drags, sliders, camera moves, dummy add and remove. Reset joint clears the selected joint; Reset all resets the active dummy and camera and leaves locked joints alone.

The controls sit in three nested panels: **1 Joints**, **2 Move dummy** and **3 Save pose**. Open a panel to see its controls; one panel is open at a time. The Joints panel holds the joint picker, Lock joint, rotation sliders, presets and reset buttons. The Move dummy panel holds the four move sliders and Reset position.

In **Save pose**, enter a pose name, optional credit and optional notes. Tick **I am happy with the framing** to confirm the stage view above is how the saved picture will look. The Save button stays off until the box is ticked. Moving the camera, zooming or resetting the view clears the box, so check the framing again after a camera change. Then click **Save to pending queue**. The pose is saved as joint angles for every dummy, its position and turn, and the current stage camera view, not as an image. The Admin render then uses that camera view, so the saved picture matches the stage.

The **Admin panel** has a **Pending 3D** tab. It lists saved poses with a 3D preview, the name, credit, date and notes. Set the reference ID and prompt, then click **Approve, render & add to pose list**. A progress bar and a status line show each step: preparing, rendering, packing the image, reading the pose list, adding the pose and finishing the queue. The panel draws the pose into a white 800 × 800 image from the studio camera view. The image uses the modeled mannequin, soft studio light, a soft backdrop pool and a soft floor shadow, with no grid lines. New published poses store the picture inside `additions.js` as an inline data URL, so the pose entry and its picture go live in the same commit and the pose list never shows a missing image. The entry keeps the number of dummies as its subject count, and the suggested ID follows that count (Solo, Duo, Trio or Group). The pose then leaves the 3D queue. Use **Reject** to keep a pose out of the pose list, **Move to pending** to send it back, or **Delete** to remove it. Filters show Pending, Approved, Rejected or All poses. Older poses with an image under `uploads/poses/` keep working.

Approving needs the GitHub token in Settings. Poses approved before this change stay in the **Approved** filter, with a **Render image & add to pose list** button. If the queue item cannot be removed after publishing, the pose stays marked with its pose list ID so it is not added twice.

By default the pending queue is stored in browser storage and is shared between the 3D Pose Studio and the Admin panel in the same browser on this device. To collect poses from all visitors and review them from any device, connect a free Firebase Realtime Database:

1. Open the [Firebase console](https://console.firebase.google.com/), create a project and open **Build → Realtime Database**.
2. Create a database, open its **Rules** tab, paste the rules below and click **Publish**.
3. Copy the database URL, for example `https://your-project-default-rtdb.firebaseio.com`, and paste it into `firebaseUrl` in `pose-db-config.js`.
4. Publish that file. The studio badge then reads **Shared queue** and the Admin tab reads **Shared database**.

```json
{
  "rules": {
    "pendingPoses": {
      ".read": true,
      ".write": true,
      ".indexOn": ["status", "createdAt"]
    }
  }
}
```

The shared queue has no sign-in and no secret keys. Anyone can read or write the `pendingPoses` path, so keep it to pose data and moderate if spam appears. The studio, admin tab and queue code live in `pose3d.html`, `pose3d-core.js`, `pending-db.js` and `pose-db-config.js`. Keep those files together to use the studio offline.

## Outfit Exploration coverage

The first ten [gallery](https://www.deviantart.com/melonimusic/gallery/104985114/outfit-exploration) titles were matched to saved artwork. Check designs visually before adding further references, since gallery order can change.

- The two poolside butterfly scenes share Butterfly Pool. Whiskered Feline Surprise reuses Melon Slice and AcidMelons.
- Candy Comet and Solar Tide had one look each in the picker. Candy Comet Flares and Solar Tide Cargo cover their partners.
- Ember Alloy includes Rider and Road. Lunar Embrace includes Lunar Eclipse and Lunar Orbit. Emberveil Kiss includes Autumn and Dusk.
- Honeycomb Lounge and Prism Rush each have one sheet.

## Pattern and Style Swatches

Open [Swatches](https://caszgamermd.github.io/PoseR/#swatches) (or the Swatches tab) to browse pattern and style references added from the admin panel. Swatches list in rainbow order (Red, Orange, Yellow, Green, Blue, Indigo, Violet, then the other style swatches). Filter by type (Pattern or Style) and color, search by name or prompt, roll a random swatch, save the swatch as a PNG, or copy its editable prompt. Click a swatch to inspect it, then click **Set as active swatch** to use it on the Roll page. Swatches live in `additions.js` under `swatches`, and the admin panel keeps new swatches in rainbow order.

## Admin panel

Open https://caszgamermd.github.io/PoseR/admin.html to add poses and outfits without editing code. Upload an image, drag the square crop box, fill in the details, and click Publish. The panel saves the cropped image under `uploads/` and adds the entry to `additions.js` in the repo. GitHub Pages shows the new entry in about a minute. The **Pending 3D** tab reviews poses from the 3D Pose Studio. Reject, move and delete do not need a GitHub token. Approving a pose to the pose list needs the token.

Publishing needs a GitHub token with Contents read and write access to `CaszGamerMD/PoseR`. The admin page has steps to make a fine-grained token. The token stays in that browser only.

To turn artwork or a photo of a character into an outfit-only reference, use **Extract outfit from a picture** in the Outfit tab. Upload the picture, pick the views and click Extract outfit. The picture goes to Google's Gemini image model, which removes the character and draws only the outfit on white. You review the result, click Use this image, then crop and publish as usual. This needs a Google AI Studio API key saved in Settings. Google bills image editing per picture, and these image models have no free API tier. Back views and hidden details are drawn by the model as interpretations.

- A new pose image is square and saved at 640 x 640. Pick Human or Animal, the character count, a name, the prompt and the reference ID.
- A new outfit image is square and saved at 1024 x 1024. Pick the wardrobe (Female or Male), owner, style, colors, name and prompt. Choose Community as the owner for either wardrobe, then enter the creator credit. The site lists the outfit under Community, shows the credit by the name and includes it in search.
- A new swatch image is square and saved at 512 x 512. Pick Pattern or Style, a name, colors and a prompt.
- You can queue several images at once. Choose or drop multiple files in any Add tab, or click Add more while editing. Queued images wait in the Image queue card. Click one to load it into the crop box and fill in its details. After you publish, the next queued image of the same type opens. The queue clears when you reload the page.
- The panel reads `index.html` to suggest the next free pose ID. It writes `uploads/poses/...webp`, `uploads/outfits/...webp`, `uploads/swatches/...webp` and `additions.js` with the GitHub API. Approved 3D poses are stored inline in `additions.js` instead of `uploads/poses/`.
- The **Delete entries** tab lists the entries added from the admin panel: poses, women's outfits, men's outfits and swatches. Pick a type or search, then click **Delete** to remove the entry from `additions.js` and delete its image file from GitHub. Built-in entries inside `index.html` are not in this list.

## Updating the catalog

GitHub Pages serves the root of main. The page includes the original artwork and prompts. Keep batch1.js, batch2.js, casz.js and additions.js alongside it for the additional collections. Use the admin panel to add entries, or edit `additions.js` by hand: it sets `window.adminAdditions` with `poses`, `outfits`, `maleOutfits` and `swatches` arrays. Community outfits set `owner` to `Community` and keep the credit in `creator`. Search for `const extra` in index.html for an example of adding a reference to the original pose list. Set count to the exact number of subjects, from 1 through 8. Add `animal: true` to a cat reference. Each button turns on once it has a reference. Use relative image paths and keep any new external files beside the HTML for offline use.