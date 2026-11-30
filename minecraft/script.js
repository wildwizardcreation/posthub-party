// each modlist is found through its "show libraries" checkbox so the html doesn't need extra ids
const modlists = [
    { file: 'mods-server.json', toggle: 'server libraries' },
    { file: 'mods-client.json', toggle: 'client libraries' }
];

// turns human readable names into id strings so mod titles and tutorial headings
// can be written a little differently and still find each other
function slugify(text) {
    return text.toLowerCase().replace(/[^a-z0-9]/g, '');
}

// temp redirect icon inside the mod's card that opens its section on the tutorials page.
function buildTutorialButton(mod) {
    const url = 'tutorials.html#' + slugify(mod.title);
    const button = document.createElement('span');
    button.className = 'mod-tutorial';
    button.textContent = '?';
    button.title = `how to use ${mod.title}`;
    button.setAttribute('role', 'link');
    button.tabIndex = 0;

    // stops the card's own link from opening too
    button.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        location.href = url;
    });
    button.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
            e.preventDefault();
            location.href = url;
        }
    });
    return button;
}

// build each list entry
function buildMod(mod) {
    const li = document.createElement('li');
    li.className = mod.library ? 'mod-library' : 'mod';

    const a = document.createElement('a');
    a.href = mod.link;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';

    const img = document.createElement('img');
    img.src = mod.icon;
    img.alt = '';

    const text = document.createElement('div');

    const name = document.createElement('div');
    name.className = 'mod-name';
    name.textContent = mod.title;

    const desc = document.createElement('div');
    desc.className = 'mod-desc';
    desc.textContent = mod.description;

    text.append(name, desc);
    a.append(img, text);
    if (mod.hasTutorial) a.append(buildTutorialButton(mod));
    li.append(a);
    return li;
}

// libraries stay hidden until their list's checkbox is ticked.
// the counter in the summary reads (shown/total), so it fills up once libraries are shown
function updateLibraries(list, checkbox) {
    list.querySelectorAll('.mod-library').forEach(li => {
        li.hidden = !checkbox.checked;
    });

    const counter = list.closest('details').querySelector('.mod-count');
    if (!counter) return;
    const total = list.children.length;
    const shown = list.querySelectorAll('li:not([hidden])').length;
    counter.textContent = `(${shown}/${total})`;
}

modlists.forEach(({ file, toggle }) => {
    const checkbox = document.querySelector(`input[name="${toggle}"]`);
    if (!checkbox) return;
    const list = checkbox.closest('details').querySelector('ul.modlist');
    checkbox.addEventListener('change', () => updateLibraries(list, checkbox));

    fetch(file)
        .then(res => res.json())
        .then(mods => {
            // entries titled "template" are placeholders and get skipped
            const items = mods
                .filter(mod => mod.title !== 'template')
                .map(buildMod);
            list.replaceChildren(...items);
            updateLibraries(list, checkbox);
        })
        .catch(err => console.error(`couldn't load ${file}:`, err));
});

// on the tutorials page every heading gets an id made from its own text. this redirects the "?" links 
// to land on it so i dont have to keep ids in sync by hand
if (!document.querySelector('.modlist')) {
    document.querySelectorAll('.main h2, .main h3').forEach(heading => {
        heading.id = slugify(heading.textContent);
    });

    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
}
