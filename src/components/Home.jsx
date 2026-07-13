import { useEffect, useRef } from 'react';
import '../assets/style/Home.css';
import ironmanImg from '../assets/images/iron.jpg';
import doctordoomImg from '../assets/images/doomm.jpg';
import avengersImg from '../assets/images/ave4.jpg';
import doomsdayImg from '../assets/images/ave2.jpg';


const roundImageCorners = (img, radiusRatio, targetAspect) => {
  const canvas = document.createElement('canvas');
  
  let canvasWidth = img.width;
  let canvasHeight = img.height;
  
  if (targetAspect) {
    const imgAspect = img.width / img.height;
    if (imgAspect > targetAspect) {
      canvasHeight = img.height;
      canvasWidth = img.height * targetAspect;
    } else {
      canvasWidth = img.width;
      canvasHeight = img.width / targetAspect;
    }
  }
  
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext('2d');
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  const sx = (img.width - canvasWidth) / 2;
  const sy = (img.height - canvasHeight) / 2;
  
  const radius = Math.min(canvasWidth, canvasHeight) * radiusRatio;
  
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.lineTo(canvas.width - radius, 0);
  ctx.quadraticCurveTo(canvas.width, 0, canvas.width, radius);
  ctx.lineTo(canvas.width, canvas.height - radius);
  ctx.quadraticCurveTo(canvas.width, canvas.height, canvas.width - radius, canvas.height);
  ctx.lineTo(radius, canvas.height);
  ctx.quadraticCurveTo(0, canvas.height, 0, canvas.height - radius);
  ctx.lineTo(0, radius);
  ctx.quadraticCurveTo(0, 0, radius, 0);
  ctx.closePath();
  ctx.clip();
  
  ctx.drawImage(img, sx, sy, canvasWidth, canvasHeight, 0, 0, canvas.width, canvas.height);
  return canvas;
};

const Home = () => {
  const containerRef = useRef(null);

  useEffect(() => {
    const scripts = [
      'https://cdnjs.cloudflare.com/ajax/libs/three.js/r75/three.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/gsap/1.18.0/TweenMax.min.js',
      'https://s3-us-west-2.amazonaws.com/s.cdpn.io/175711/bas.js',
      'https://s3-us-west-2.amazonaws.com/s.cdpn.io/175711/OrbitControls-2.js'
    ];

    let loadedCount = 0;
    const loadedScripts = [];

    const loadScript = (url) => {
      const script = document.createElement('script');
      script.src = url;
      script.async = false;
      script.onload = () => {
        loadedCount++;
        if (loadedCount === scripts.length) {
          // Give a split second for the window context objects to bind completely
          setTimeout(runAnimationEngine, 50);
        }
      };
      document.body.appendChild(script);
      loadedScripts.push(script);
    };

    scripts.forEach(loadScript);

    function runAnimationEngine() {
      const THREE = window.THREE;
      const TweenMax = window.TweenMax;
      const TimelineMax = window.TimelineMax;
      const Power0 = window.Power0;

      if (!containerRef.current) return;

      function init() {
        var root = new THREERoot({
          createCameraControls: !true,
          antialias: (window.devicePixelRatio === 1),
          fov: 80
        });

        root.renderer.setClearColor(0x000000, 0);
        root.renderer.setPixelRatio(window.devicePixelRatio || 1);
        root.camera.position.set(0, 0, 60);

        var width = 100;
        var height = 56;

        var slideConfigs = [
          { image: ironmanImg, titleId: 'title-ironman', bgId: 'bg-ironman' },
          { image: doctordoomImg, titleId: 'title-doctordoom', bgId: 'bg-doctordoom' },
          { image: avengersImg, titleId: 'title-avengers', bgId: 'bg-avengers' },
          { image: doomsdayImg, titleId: 'title-doomsday', bgId: 'bg-doomsday' }
        ];

        var slides = [];

        slideConfigs.forEach(function(config, index) {
          var slide = new Slide(width, height, 'in');
          // Initialize states: only index 0 is visible and converged, others are invisible and dispersed
          slide.opacity = index === 0 ? 1 : 0;
          slide.time = index === 0 ? slide.totalDuration : 0;
          slide.material.transparent = true;

          var loader = new THREE.ImageLoader();
          loader.setCrossOrigin('Anonymous');
          loader.load(config.image, function(img) {
            const roundedImg = roundImageCorners(img, 0.08, width / height);
            slide.setImage(roundedImg);
          });

          root.scene.add(slide);
          slides.push(slide);
        });

        var titleElements = slideConfigs.map(function(config) {
          return document.getElementById(config.titleId);
        });

        var bgElements = slideConfigs.map(function(config) {
          return document.getElementById(config.bgId);
        });

        titleElements.forEach(function(title, index) {
          if (title) TweenMax.set(title, { opacity: index === 0 ? 1 : 0 });
        });

        bgElements.forEach(function(bg, index) {
          if (bg) TweenMax.set(bg, { opacity: index === 0 ? 1 : 0 });
        });

        var slideDuration = 5.5;
        var staticDuration = 3.0;
        var transitionDuration = 2.5;
        var tl = new TimelineMax({ repeat: -1, repeatDelay: 0 });

        slideConfigs.forEach(function(config, index) {
          // Slide stays static until index * slideDuration + staticDuration,
          // then transitions to nextIndex over transitionDuration.
          var startTime = index * slideDuration + staticDuration;
          var nextIndex = (index + 1) % slides.length;

          var currentSlide = slides[index];
          var nextSlide = slides[nextIndex];

          // Current slide disperses (time from totalDuration to 0, opacity from 1 to 0)
          tl.to(currentSlide, transitionDuration, { time: 0, ease: Power0.easeInOut }, startTime);
          tl.to(currentSlide, transitionDuration, { opacity: 0, ease: Power0.easeInOut }, startTime);

          // Next slide converges (time from 0 to totalDuration, opacity from 0 to 1)
          tl.to(nextSlide, transitionDuration, { time: nextSlide.totalDuration, ease: Power0.easeInOut }, startTime);
          tl.to(nextSlide, transitionDuration, { opacity: 1, ease: Power0.easeInOut }, startTime);

          // Also animate the HTML titles and background overlays
          var currentTitle = titleElements[index];
          var currentBg = bgElements[index];
          var nextTitle = titleElements[nextIndex];
          var nextBg = bgElements[nextIndex];

          if (currentTitle) {
            tl.to(currentTitle, transitionDuration, { opacity: 0, ease: Power0.easeInOut }, startTime);
          }
          if (currentBg) {
            tl.to(currentBg, transitionDuration, { opacity: 0, ease: Power0.easeInOut }, startTime);
          }
          if (nextTitle) {
            tl.to(nextTitle, transitionDuration, { opacity: 1, ease: Power0.easeInOut }, startTime);
          }
          if (nextBg) {
            tl.to(nextBg, transitionDuration, { opacity: 1, ease: Power0.easeInOut }, startTime);
          }
        });

        createTweenScrubber(tl);

        window.addEventListener('keyup', function(e) {
          if (e.keyCode === 80) {
            tl.paused(!tl.paused());
          }
        });
      }

      function Slide(width, height, animationPhase) {
        var plane = new THREE.PlaneGeometry(width, height, width * 2, height * 2);
        THREE.BAS.Utils.separateFaces(plane);
        
        var geometry = new SlideGeometry(plane);
        geometry.bufferUVs();
        geometry.bufferPositions(); // Added missing structural position calculation loop

        var aAnimation = geometry.createAttribute('aAnimation', 2);
        var aStartPosition = geometry.createAttribute('aStartPosition', 3);
        var aControl0 = geometry.createAttribute('aControl0', 3);
        var aControl1 = geometry.createAttribute('aControl1', 3);
        var aEndPosition = geometry.createAttribute('aEndPosition', 3);

        var i, i2, i3, v;
        var minDuration = 0.8;
        var maxDuration = 1.2;
        var maxDelayX = 0.9;
        var maxDelayY = 0.125;
        var stretch = 0.11;

        this.totalDuration = maxDuration + maxDelayX + maxDelayY + stretch;

        var startPosition = new THREE.Vector3();
        var control0 = new THREE.Vector3();
        var control1 = new THREE.Vector3();
        var endPosition = new THREE.Vector3();
        var tempPoint = new THREE.Vector3();

        function getControlPoint0(centroid) {
          var signY = Math.sign(centroid.y);
          tempPoint.x = THREE.Math.randFloat(0.1, 0.3) * 50;
          tempPoint.y = signY * THREE.Math.randFloat(0.1, 0.3) * 70;
          tempPoint.z = THREE.Math.randFloatSpread(20);
          return tempPoint;
        }

        function getControlPoint1(centroid) {
          var signY = Math.sign(centroid.y);
          tempPoint.x = THREE.Math.randFloat(0.3, 0.6) * 50;
          tempPoint.y = -signY * THREE.Math.randFloat(0.3, 0.6) * 70;
          tempPoint.z = THREE.Math.randFloatSpread(20);
          return tempPoint;
        }

        for (i = 0, i2 = 0, i3 = 0; i < geometry.faceCount; i++, i2 += 6, i3 += 9) {
          var face = plane.faces[i];
          var centroid = THREE.BAS.Utils.computeCentroid(plane, face);

          var duration = THREE.Math.randFloat(minDuration, maxDuration);
          var delayX = THREE.Math.mapLinear(centroid.x, -width * 0.5, width * 0.5, 0.0, maxDelayX);
          var delayY = animationPhase === 'in' 
            ? THREE.Math.mapLinear(Math.abs(centroid.y), 0, height * 0.5, 0.0, maxDelayY)
            : THREE.Math.mapLinear(Math.abs(centroid.y), 0, height * 0.5, maxDelayY, 0.0);

          for (v = 0; v < 6; v += 2) {
            aAnimation.array[i2 + v]     = delayX + delayY + (Math.random() * stretch * duration);
            aAnimation.array[i2 + v + 1] = duration;
          }

          endPosition.copy(centroid);
          startPosition.copy(centroid);

          if (animationPhase === 'in') {
            control0.copy(centroid).sub(getControlPoint0(centroid));
            control1.copy(centroid).sub(getControlPoint1(centroid));
          } else {
            control0.copy(centroid).add(getControlPoint0(centroid));
            control1.copy(centroid).add(getControlPoint1(centroid));
          }

          for (v = 0; v < 9; v += 3) {
            aStartPosition.array[i3 + v]     = startPosition.x;
            aStartPosition.array[i3 + v + 1] = startPosition.y;
            aStartPosition.array[i3 + v + 2] = startPosition.z;

            aControl0.array[i3 + v]     = control0.x;
            aControl0.array[i3 + v + 1] = control0.y;
            aControl0.array[i3 + v + 2] = control0.z;

            aControl1.array[i3 + v]     = control1.x;
            aControl1.array[i3 + v + 1] = control1.y;
            aControl1.array[i3 + v + 2] = control1.z;

            aEndPosition.array[i3 + v]     = endPosition.x;
            aEndPosition.array[i3 + v + 1] = endPosition.y;
            aEndPosition.array[i3 + v + 2] = endPosition.z;
          }
        }

        var material = new THREE.BAS.BasicAnimationMaterial(
          {
            shading: THREE.FlatShading,
            side: THREE.DoubleSide,
            transparent: true,
            uniforms: { uTime: {type: 'f', value: 0} },
            shaderFunctions: [
              THREE.BAS.ShaderChunk['cubic_bezier'],
              THREE.BAS.ShaderChunk['ease_in_out_cubic'],
              THREE.BAS.ShaderChunk['quaternion_rotation']
            ],
            shaderParameters: [
              'uniform float uTime;',
              'attribute vec2 aAnimation;',
              'attribute vec3 aStartPosition;',
              'attribute vec3 aControl0;',
              'attribute vec3 aControl1;',
              'attribute vec3 aEndPosition;',
            ],
            shaderVertexInit: [
              'float tDelay = aAnimation.x;',
              'float tDuration = aAnimation.y;',
              'float tTime = clamp(uTime - tDelay, 0.0, tDuration);',
              'float tProgress = ease(tTime, 0.0, 1.0, tDuration);'
            ],
            shaderTransformPosition: [
              (animationPhase === 'in' ? 'transformed *= tProgress;' : 'transformed *= 1.0 - tProgress;'),
              'transformed += cubicBezier(aStartPosition, aControl0, aControl1, aEndPosition, tProgress);'
            ]
          },
          {
            map: (() => {
              var tex = new THREE.Texture();
              tex.minFilter = THREE.LinearFilter;
              tex.magFilter = THREE.LinearFilter;
              tex.generateMipmaps = false;
              return tex;
            })()
          }
        );


        THREE.Mesh.call(this, geometry, material);
        this.frustumCulled = false;
      }
      Slide.prototype = Object.create(THREE.Mesh.prototype);
      Slide.prototype.constructor = Slide;
      Object.defineProperty(Slide.prototype, 'time', {
        get: function () { return this.material.uniforms['uTime'].value; },
        set: function (v) { this.material.uniforms['uTime'].value = v; }
      });

      Object.defineProperty(Slide.prototype, 'opacity', {
        get: function () { return this.material.uniforms['opacity'].value; },
        set: function (v) {
          if (this.material.uniforms['opacity']) {
            this.material.uniforms['opacity'].value = v;
          }
          this.material.opacity = v;
        }
      });

      Slide.prototype.setImage = function(image) {
        this.material.uniforms.map.value.image = image;
        this.material.uniforms.map.value.needsUpdate = true;
      };

      function SlideGeometry(model) {
        THREE.BAS.ModelBufferGeometry.call(this, model);
      }
      SlideGeometry.prototype = Object.create(THREE.BAS.ModelBufferGeometry.prototype);
      SlideGeometry.prototype.constructor = SlideGeometry;
      
      // Fixed: Explicit declaration of face buffer parameters mapping
      SlideGeometry.prototype.bufferPositions = function () {
        var positionBuffer = this.createAttribute('position', 3).array;
        for (var i = 0; i < this.faceCount; i++) {
          var face = this.modelGeometry.faces[i];
          var centroid = THREE.BAS.Utils.computeCentroid(this.modelGeometry, face);
          var a = this.modelGeometry.vertices[face.a];
          var b = this.modelGeometry.vertices[face.b];
          var c = this.modelGeometry.vertices[face.c];

          positionBuffer[face.a * 3]     = a.x - centroid.x;
          positionBuffer[face.a * 3 + 1] = a.y - centroid.y;
          positionBuffer[face.a * 3 + 2] = a.z - centroid.z;

          positionBuffer[face.b * 3]     = b.x - centroid.x;
          positionBuffer[face.b * 3 + 1] = b.y - centroid.y;
          positionBuffer[face.b * 3 + 2] = b.z - centroid.z;

          positionBuffer[face.c * 3]     = c.x - centroid.x;
          positionBuffer[face.c * 3 + 1] = c.y - centroid.y;
          positionBuffer[face.c * 3 + 2] = c.z - centroid.z;
        }
      };

      function THREERoot(params) {
        params = utils.extend({
          fov: 60, zNear: 10, zFar: 100000, createCameraControls: true
        }, params);

        this.renderer = new THREE.WebGLRenderer({ antialias: params.antialias, alpha: true });
        this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
        
        if (containerRef.current) {
          containerRef.current.appendChild(this.renderer.domElement);
        }

        // Fixed typo: changed lowercase params.zfar to camelCase params.zFar
        this.camera = new THREE.PerspectiveCamera(params.fov, window.innerWidth / window.innerHeight, params.zNear, params.zFar);
        this.scene = new THREE.Scene();

        if (params.createCameraControls && THREE.OrbitControls) {
          this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        }

        this.resize = this.resize.bind(this);
        this.tick = this.tick.bind(this);
        this.resize();
        this.tick();

        window.addEventListener('resize', this.resize, false);
      }
      THREERoot.prototype = {
        tick: function () {
          this.update();
          this.render();
          requestAnimationFrame(this.tick);
        },
        update: function () { this.controls && this.controls.update(); },
        render: function () { this.renderer.render(this.scene, this.camera); },
        resize: function () {
          this.camera.aspect = window.innerWidth / window.innerHeight;
          this.camera.updateProjectionMatrix();
          this.renderer.setSize(window.innerWidth, window.innerHeight);
        }
      };

      var utils = {
        extend: function (dst, src) {
          for (var key in src) { dst[key] = src[key]; }
          return dst;
        }
      };

      function createTweenScrubber(tween, seekSpeed) {
        seekSpeed = seekSpeed || 0.001;
        function stop() { TweenMax.to(tween, 1, {timeScale:0}); }
        function resume() { TweenMax.to(tween, 1, {timeScale:1}); }
        function seek(dx) {
          var progress = tween.progress();
          var p = THREE.Math.clamp((progress + (dx * seekSpeed)), 0, 1);
          tween.progress(p);
        }

        var _cx = 0;
        var mouseDown = false;

        window.addEventListener('mousedown', function(e) {
          mouseDown = true;
          _cx = e.clientX;
          stop();
        });
        window.addEventListener('mouseup', function() {
          mouseDown = false;
          resume();
        });
        window.addEventListener('mousemove', function(e) {
          if (mouseDown === true) {
            var cx = e.clientX;
            var dx = cx - _cx;
            _cx = cx;
            seek(dx);
          }
        });
      }

      init();
    }

    const currentContainer = containerRef.current;
    return () => {
      if (currentContainer) {
        currentContainer.innerHTML = '';
      }
      loadedScripts.forEach(script => script.remove());
    };
  }, []);

  return (
    <div className="home-container">
      <div className="bg-overlay bg-ironman" id="bg-ironman"></div>
      <div className="bg-overlay bg-doctordoom" id="bg-doctordoom"></div>
      <div className="bg-overlay bg-avengers" id="bg-avengers"></div>
      <div className="bg-overlay bg-doomsday" id="bg-doomsday"></div>
      <div id="three-container" ref={containerRef}></div>
      <div className="title-container">
        <h1 id="title-ironman" className="slide-title">Iron Man</h1>
        <h1 id="title-doctordoom" className="slide-title">Doctor Doom</h1>
        <h1 id="title-avengers" className="slide-title">Avengers</h1>
        <h1 id="title-doomsday" className="slide-title">Doomsday</h1>
      </div>
      <div id="instructions">Click And Drag To Control The Animation</div>
    </div>
  );
};

export default Home;