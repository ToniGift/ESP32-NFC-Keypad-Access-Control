# Display dependencies

The original Pico W sketch imports `simple.MQTTClient` and `ili9341.ILI9341`.
Those third-party files were not present in the original repository and have not
been invented or replaced during this restructure.

Upload the matching drivers to the Pico W filesystem (root or `/lib`).
The display application expects this particular interface:

```python
from simple import MQTTClient
import ili9341

tft = ili9341.ILI9341(spi, cs=..., dc=..., rst=..., w=..., h=..., r=...)
tft.fill_rectangle(x, y, width, height, ili9341.color565(r, g, b))
tft.chars(text, x, y)
```

Different libraries named `ili9341.py` expose different constructor names and text
methods; installing one at random is not sufficient. Recover the driver version
from the working board or adapt the application to a documented driver and test
it on the actual module. Record its source and license before committing a copy.

The original code configures a 320 x 320 display but draws inside 240 x 320.
That inconsistency is preserved and documented rather than treated as verified
hardware geometry. Confirm the panel model, driver and orientation before changing it.
