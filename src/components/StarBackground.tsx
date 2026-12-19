/** Pure-CSS parallax starfield: zero JavaScript cost per frame. */
const StarBackground = () => (
  <div className="starfield" aria-hidden="true">
    <div className="starfield-layer starfield-layer-a" />
    <div className="starfield-layer starfield-layer-b" />
  </div>
);

export default StarBackground;
