import RangeSlider from "https://esm.sh/svelte-range-slider-pips";


const savedValue = parseInt(window.localStorage.getItem('kelvin') ?? 4900);
const slider = new RangeSlider({
    target: document.querySelector('#kelvin'),
    props: {
        min: 2600,
        max: 6600,
        value: savedValue,
        pips: true,
        all: 'label',
        step: 100,
        pipstep: 0.5,
        suffix: 'K',
        limits: [2700,6500]
    }
});

function mapValue(value, inMin, inMax, outMin = 0, outMax = 1) {
  const proportion = (value - inMin) / (inMax - inMin);
  return outMin + (proportion * (outMax - outMin));
}
const $w = document.querySelector('.warm-overlay');
const $c = document.querySelector('.cold-overlay');
function setTemperature(v) {
    let cold_opacity = mapValue( v, 4900, 6500, 0, 0.8 );
    let warm_opacity = mapValue( v, 4900, 2700, 0, 0.8 );
    if ( v > 4900 ) {
        $w.style.opacity = 0;
        $c.style.opacity = cold_opacity;
    } else {
        $w.style.opacity = warm_opacity;
        $c.style.opacity = 0;
    }
}
slider.$on('change', function({ detail }) {
    const v = detail.value;
    setTemperature(v);
    window.localStorage.setItem('kelvin', v);
});

setTemperature(savedValue);






/* handle theme toggle */

const darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
const $themeToggle = document.querySelector('#theme-toggle');
$themeToggle.checked = darkMode;
document.body.classList.add('themed');