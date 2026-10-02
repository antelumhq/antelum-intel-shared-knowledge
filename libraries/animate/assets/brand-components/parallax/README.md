# Sunset landscape parallax

An editable, text-free 1920 x 1080 five-second component. Four independently rendered native image layers: sky, distant mountains, cabin hillside, near foliage. Open index.html in HyperFrames or serve this folder. No external network assets.

Edit ParallaxLandscape.defaults in parallax.js to change cameraPush, overscan, or each layer's speedX, speedY, entryX, entryY and delay. Speeds are pixels per second at 1920 x 1080. Entry duration is 0.4 seconds with strong moving blur and sharp eased acceleration/deceleration. After entrance every layer is crisp. Foreground moves fastest; the sky moves slowest. The camera pushes in by 2.4 percent.

API: ParallaxLandscape.create(container, {baseUrl, cameraPush, overscan, layers}) returns ready, renderAt(seconds), config and dispose(). Preserve overscan sufficient for the fastest layer. The five-second result can be used without the separate Kling video or supplied music.

Original generated imagined travel setting. No actual property listing, place name or availability claim.
