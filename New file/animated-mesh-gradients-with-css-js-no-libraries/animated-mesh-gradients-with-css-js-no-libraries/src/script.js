// utils
// shuffle
const shuffle = (arr) => {
  for (
    let j, x, i = arr.length;
    i;
    j = parseInt(Math.random() * i), x = arr[--i], arr[i] = arr[j], arr[j] = x
  );
  return arr;
};

// assign random blob colors
const assignBlobColors = (arr) => {
  [0, 1, 2, 3].forEach((i) => {
    const node = document.getElementById(`color-${i}`);
    node.style.backgroundColor = arr[i];
  });
};

// execution
// get the base canvas
let can = document.getElementById("color-base");

// define random colors array
// change here for using your own colors
let colors = ["#d1fae5", "#42b6c6", "#5eead4", "#d8b4fe", "#f3e8ff"];

const heyMelody = () => {
  // select a base color
  const baseColor = colors[Math.floor(Math.random() * colors.length)];

  // remove the base color from the array
  const blobColors = shuffle(colors.filter((color) => color !== baseColor));

  // set base color
  can.style.background = baseColor;

  // set blob colors
  assignBlobColors(blobColors);
};

// first run
heyMelody();

// keep on animating
setInterval(() => heyMelody(), 3000);
