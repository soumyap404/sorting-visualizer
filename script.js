let array = [];
let delay = 200; // delay in ms (lower = faster)
let isPaused = false;

// Generate random array
function generateArray(size = 30) {
    array = [];
    const barsContainer = document.getElementById("bars");
    barsContainer.innerHTML = "";

    for (let i = 0; i < size; i++) {
        let value = Math.floor(Math.random() * 300) + 20;
        array.push(value);

        const bar = document.createElement("div");
        bar.classList.add("bar");
        bar.style.height = value + "px";
        const label = document.createElement('span');
        label.classList.add('bar-label');
        label.innerText = value;
        bar.appendChild(label);
        barsContainer.appendChild(bar);
    }
}
generateArray();

// Speed slider: map slider value to delay inversely so sliding right => faster
const speedSlider = document.getElementById("speed");
function setDelayFromSlider(val) {
    const s = speedSlider;
    const min = Number(s.min ?? 50);
    const max = Number(s.max ?? 1000);
    // Invert mapping: when slider is at max, delay should be near min; when at min, delay near max
    const v = Number(val);
    delay = Math.max(1, Math.round(max + min - v));
}
if (speedSlider) {
    setDelayFromSlider(speedSlider.value);
    speedSlider.addEventListener('input', (e) => setDelayFromSlider(e.target.value));
}

// Sleep helper
function sleep(ms) {
    return new Promise(async resolve => {
        let waited = 0;
        const step = 20;
        while (waited < ms) {
            if (!isPaused) {
                await new Promise(r => setTimeout(r, Math.min(step, ms - waited)));
                waited += step;
            } else {
                // while paused, wait in short intervals until resumed
                await new Promise(r => setTimeout(r, 100));
            }
        }
        resolve();
    });
}

// Bubble Sort
async function bubbleSort() {
    let bars = document.getElementsByClassName("bar");
    for (let i = 0; i < array.length - 1; i++) {
        for (let j = 0; j < array.length - i - 1; j++) {
            bars[j].style.background = "yellow";
            bars[j+1].style.background = "yellow";

            await sleep(delay);

            if (array[j] > array[j+1]) {
                [array[j], array[j+1]] = [array[j+1], array[j]];
                setBarHeight(bars, j, array[j]);
                setBarHeight(bars, j+1, array[j+1]);
            }

            bars[j].style.background = "#38bdf8";
            bars[j+1].style.background = "#38bdf8";
        }
        bars[array.length - 1 - i].style.background = "lightgreen";
    }
    bars[0].style.background = "lightgreen";
}

// Selection Sort
async function selectionSort() {
    let bars = document.getElementsByClassName("bar");
    for (let i = 0; i < array.length; i++) {
        let minIdx = i;
        bars[i].style.background = "yellow";
        for (let j = i + 1; j < array.length; j++) {
            bars[j].style.background = "orange";
            await sleep(delay);
            if (array[j] < array[minIdx]) {
                minIdx = j;
            }
            bars[j].style.background = "#38bdf8";
        }
        [array[i], array[minIdx]] = [array[minIdx], array[i]];
    setBarHeight(bars, i, array[i]);
    setBarHeight(bars, minIdx, array[minIdx]);
        bars[i].style.background = "lightgreen";
    }
}

// Insertion Sort
async function insertionSort() {
    let bars = document.getElementsByClassName("bar");
    for (let i = 1; i < array.length; i++) {
        let key = array[i];
        let j = i - 1;

        while (j >= 0 && array[j] > key) {
            array[j + 1] = array[j];
            setBarHeight(bars, j + 1, array[j]);
            bars[j + 1].style.background = "yellow";
            await sleep(delay);
            j--;
        }
        array[j + 1] = key;
        setBarHeight(bars, j + 1, key);
    }
    for (let k = 0; k < array.length; k++) {
        bars[k].style.background = "lightgreen";
    }
}

// Start sorting
// Utility to swap bars and array values (with animation)
async function swap(bars, i, j) {
    [array[i], array[j]] = [array[j], array[i]];
    setBarHeight(bars, i, array[i]);
    setBarHeight(bars, j, array[j]);
    bars[i].classList.add('highlight');
    bars[j].classList.add('highlight');
    await sleep(delay);
    bars[i].classList.remove('highlight');
    bars[j].classList.remove('highlight');
}

// Helper to update a bar's height and its numeric label
function setBarHeight(bars, idx, value) {
    if (!bars[idx]) return;
    bars[idx].style.height = value + 'px';
    const lbl = bars[idx].querySelector('.bar-label');
    if (lbl) lbl.innerText = value;
}

// Quick Sort (Lomuto partition)
async function quickSortWrapper() {
    let bars = document.getElementsByClassName('bar');
    await quickSort(0, array.length - 1, bars);
    // mark sorted
    for (let k = 0; k < bars.length; k++) bars[k].style.background = 'lightgreen';
}

async function quickSort(low, high, bars) {
    if (low < high) {
        let p = await partition(low, high, bars);
        await quickSort(low, p - 1, bars);
        await quickSort(p + 1, high, bars);
    }
}

async function partition(low, high, bars) {
    let pivot = array[high];
    bars[high].style.background = 'purple';
    let i = low - 1;
    for (let j = low; j < high; j++) {
        bars[j].style.background = 'yellow';
        await sleep(delay);
        if (array[j] < pivot) {
            i++;
            await swap(bars, i, j);
        }
        bars[j].style.background = '#38bdf8';
    }
    await swap(bars, i + 1, high);
    bars[high].style.background = '#38bdf8';
    return i + 1;
}

// Merge Sort
async function mergeSortWrapper() {
    let bars = document.getElementsByClassName('bar');
    await mergeSort(0, array.length - 1, bars);
    for (let k = 0; k < bars.length; k++) bars[k].style.background = 'lightgreen';
}

async function mergeSort(left, right, bars) {
    if (left >= right) return;
    let mid = Math.floor((left + right) / 2);
    await mergeSort(left, mid, bars);
    await mergeSort(mid + 1, right, bars);
    await merge(left, mid, right, bars);
}

async function merge(left, mid, right, bars) {
    let n1 = mid - left + 1;
    let n2 = right - mid;
    let L = new Array(n1);
    let R = new Array(n2);
    for (let i = 0; i < n1; i++) L[i] = array[left + i];
    for (let j = 0; j < n2; j++) R[j] = array[mid + 1 + j];

    let i = 0, j = 0, k = left;
    while (i < n1 && j < n2) {
        bars[k].style.background = 'yellow';
        await sleep(delay);
        if (L[i] <= R[j]) {
            array[k] = L[i];
            setBarHeight(bars, k, array[k]);
            i++;
        } else {
            array[k] = R[j];
            setBarHeight(bars, k, array[k]);
            j++;
        }
        bars[k].style.background = '#38bdf8';
        k++;
    }
    while (i < n1) {
        bars[k].style.background = 'yellow';
        await sleep(delay);
        array[k] = L[i];
        setBarHeight(bars, k, array[k]);
        bars[k].style.background = '#38bdf8';
        i++; k++;
    }
    while (j < n2) {
        bars[k].style.background = 'yellow';
        await sleep(delay);
        array[k] = R[j];
        setBarHeight(bars, k, array[k]);
        bars[k].style.background = '#38bdf8';
        j++; k++;
    }
}

// Start sorting
async function startSort() {
    let algo = document.getElementById("algorithm").value;
    // disable controls while sorting (but keep pause enabled)
    document.querySelectorAll('button, select, input').forEach(el => {
        if (el.id !== 'pauseBtn') el.disabled = true;
    });
    const pauseBtn = document.getElementById('pauseBtn');
    pauseBtn.disabled = false;
    pauseBtn.innerText = 'Pause';
    isPaused = false;
    if (algo === "bubble") await bubbleSort();
    else if (algo === "selection") await selectionSort();
    else if (algo === "insertion") await insertionSort();
    else if (algo === "quick") await quickSortWrapper();
    else if (algo === "merge") await mergeSortWrapper();
    // re-enable controls
    document.querySelectorAll('button, select, input').forEach(el => el.disabled = false);
}

function togglePause() {
    isPaused = !isPaused;
    const btn = document.getElementById('pauseBtn');
    if (isPaused) {
        btn.innerText = 'Resume';
    } else {
        btn.innerText = 'Pause';
    }
}
