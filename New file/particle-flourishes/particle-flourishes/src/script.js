	let animationTime = 500;
	let pCount = 17;
	const minDistance = 20;
	const maxDistance = 42;
	const maxRotate = 22;
	const colors = [1,2,3,1,2,3,1,4];
  const variance = 200;
	
	function noise(n = 1) {
		return n/2 - Math.random() * n;
	}
	function getXY(distance,pointIndex,totalPoints) {
		const x = (distance) * Math.cos(((360+noise(8))/totalPoints*pointIndex) * Math.PI / 180);
		const y = (distance) * Math.sin(((360+noise(8))/totalPoints*pointIndex) * Math.PI / 180);
		return [x, y];
	}

	function makeParticles($el) {
    const d = JSON.parse($el.dataset.distance);
    const r = parseInt($el.dataset.rotate);
    
    const bubbleTime = animationTime * 2 + variance;
    $el.style.setProperty( '--time', bubbleTime + 'ms' );
    
		for( let i = 0; i < pCount; i++ ) {
      const t = animationTime * 2 + noise(variance * 2);
      const p = createParticle(i, t, d, r);
      const $place = $el.querySelector('.particles');
      if ( $place ) {
        $place.classList.remove('active');
        
        requestAnimationFrame(() => {
        const $particle = document.createElement('span');
          const $point = document.createElement('span');
          $particle.classList.add('particle');
          $particle.style = `
            --start-x: ${p.start[0]}px;
            --start-y: ${p.start[1]}px;
            --end-x: ${p.end[0]}px;
            --end-y: ${p.end[1]}px;
            --time: ${p.time}ms;
            --scale: ${p.scale};
            --color: var( --color-${p.color}, white );
            --rotate: ${p.rotate}deg;
          `;
          $point.classList.add('point');
          $particle.append( $point );
          $place.append($particle);
          requestAnimationFrame(() => {
            $place.classList.add('active');
          })
          setTimeout(() => {
            $place.removeChild( $particle );
          }, t );
        })
      };
		}
	}

function createParticle(i, t, d, r) {
  let rotate = noise(r/10);
  let minDistance = d[0];
  let maxDistance = d[1];
  return {
    start: getXY(minDistance,pCount-i,pCount),
    end: getXY(maxDistance+noise(7),pCount-i,pCount),
    time: t,
    scale: 0.4 + noise(0.4),
    color: colors[Math.floor(Math.random() * colors.length)],
    rotate: rotate > 0 ? (rotate  + r/20)*10 : (rotate -  r/20)*10
  }
}

const $display = document.querySelector('.display');
const $avatars = document.querySelectorAll('.avatar');
$avatars.forEach(($el) => {
  $el.addEventListener( 'click', (ev) => {
    makeParticles($el);
  });
});

const $colors = document.querySelectorAll('input[type=color]');
$colors.forEach(($el) => {
  $el.addEventListener( 'input', (ev) => {
    $display.style.setProperty( `--color-${$el.dataset.index}`, ev.target.value );
  })
});

const $count = document.querySelectorAll('#count');
$count.forEach(($el) => {
  $el.addEventListener( 'input', (ev) => {
    pCount = ev.target.valueAsNumber;
    $el.parentElement.querySelector('em').innerText = pCount;
  })
});
const $time = document.querySelectorAll('#time');
$time.forEach(($el) => {
  $el.addEventListener( 'input', (ev) => {
    animationTime = ev.target.valueAsNumber;
    $el.parentElement.querySelector('em').innerText = animationTime;
  })
});


setTimeout(() => {
  $avatars[0].click();
}, 600 );
setTimeout(() => {
  $avatars[1].click();
}, 520 );
setTimeout(() => {
  $avatars[2].click();
}, 800 );
setTimeout(() => {
  $avatars[3].click();
}, 900 );
setTimeout(() => {
  $avatars[4].click();
}, 1000 );