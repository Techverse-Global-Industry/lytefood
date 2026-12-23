// Written by scripts/prepare-photos.mjs: run it again rather than editing this file.

/** A tiny blurred copy of each photo, keyed by its address, shown while the photo loads. */
export const photoBlur: Record<string, string> = {
  "/assets/photos/matin-cappuccino.jpg":
    "data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAABwAgCdASoQAA8AA4BaJbACdAYstWOnJBU1G2+AAP7ZXrJDMbNhpWqCe1csvFwI/PUDe/7dqsOfhLfCvu3jytU0Xmr4Kb59cb724ZedrZeNSeAA",
  "/assets/photos/matin-cafe-table.jpg":
    "data:image/webp;base64,UklGRkoAAABXRUJQVlA4ID4AAADwAQCdASoQAAsAA4BaJbACdADcGxoAJbgA/uTOO8NewzRIjQS9sPHUuz6pCO9jY0kgR648G4zIQ12w+6IAAA==",
  "/assets/photos/matin-petit-dejeuner.jpg":
    "data:image/webp;base64,UklGRpgAAABXRUJQVlA4IIwAAAAQBACdASoQABEAPu1iqU2ppaOiMAgBMB2JYwDCoExgrgr2LL7ohcY2UADibY8x5qiaXfwmvI/ItzQmhz0Q40N8jcMe5j1peE4ucIB9vdtFFO+/IDu/nBroWJN1iD9/VLLReuBBvHQGmW/welQbwNVI6w4diIYWPtWnMk2cNvne5eOI8Ya0JpNHTgAAAA==",
  "/assets/photos/matin-omelette.jpg":
    "data:image/webp;base64,UklGRpAAAABXRUJQVlA4IIQAAADwAwCdASoQABMAPu1iqU2ppaOiMAgBMB2JbAC7AB4h4er1eLkgiTggAP0Zilh4ITla41Tb61DvgD+rnXLozVDAlbsy+4RZRTDwjP1HO2k1huTtSe7UWKSMrzd1XP3lM8buu/+vli/PTzXs8Gj3UVms/WT0S7bvFYRPNFws+dDwsVAAAAA=",
  "/assets/photos/midi-poisson-planche.jpg":
    "data:image/webp;base64,UklGRpYAAABXRUJQVlA4IIoAAABQBACdASoQABUAPu1iqU2ppaOiMAgBMB2JbACdMoRwABvyrAudct9d6CCAAP5mVJSTdeqYoswpzh1OYjzZU/42U3tJPbyHz8GmCUKsanaJyXXJecer/W6kGl9wXNfxNp3u2yYHeG8xKO+eYgdm2q4ysGaebf5EFpyYXVJ8vG2A59iunMc9hW9KAAA=",
  "/assets/photos/midi-poissons-panier.jpg":
    "data:image/webp;base64,UklGRnAAAABXRUJQVlA4IGQAAAAwAgCdASoQAAoAA4BaJagCdAYt9MJsmt72gAD+iTKRgMot3glj7JBMD9DdRAmjlgkU/2aumW11FJX6JhjeCbGIbibLk/5b7YwT6eB1JIdy+O+b17feFtaOa7+bu5ajiJ3r4AAA",
  "/assets/photos/midi-riz-au-gras.jpg":
    "data:image/webp;base64,UklGRooAAABXRUJQVlA4IH4AAAAQAgCdASoQABAAA4BaJbACdAYtLq0qvrSAAP4VJfp4D64lDlwCIVu/DvxzR61pMEPVZNphL8DBpoaNi+gl+n5WBDO56NsR3AWg+/1sotUqv2C7V3FmsW7sYHVDP5fCohKVMmXwABidt+p90Pq2BH9DuN2nvX5+Q3ILgoaAAAA=",
  "/assets/photos/gouter-jus-ananas.jpg":
    "data:image/webp;base64,UklGRo4AAABXRUJQVlA4IIIAAAAQBACdASoQABMAPu1iqU2ppaOiMAgBMB2JZgCdMoRwABzkMS+2cY0iAAD6DbIydmSKQEW/kRpLNCWoHz8AMj0MtjLY7ndojz+W78e0AlY1L64iSOmmIqOr9p10rGbiGXnFn5ZYfEsnziaZz5Nb2Q+qwbAQhp0ExmRfB0ggQLogyMAA",
  "/assets/photos/gouter-alloco.jpg":
    "data:image/webp;base64,UklGRp4AAABXRUJQVlA4IJIAAADQAgCdASoQAA4AA4BaJbACdGaAECeZc1R0Nxca2iQAAP7iND5pEYgN3QROccM7jyhhBupsx3A2Ih9xw0CUIE1V3zF9v31xLK+jHOBrBlKqnouZB21eUwZF4KZII30ycyeyj0jVQnvDaiqL4n5wDL6S/f5Ps2ZacdXJuQLTxaIKtySbFzYhm3tlJM8mmIfkueJGAA==",
  "/assets/photos/gouter-alloco-table.jpg":
    "data:image/webp;base64,UklGRooAAABXRUJQVlA4IH4AAACQAgCdASoQAAsAA4BaJbACdAYsj2w1xzjdpRxyAAD5euJEMvcg6QtRoeKdw4tYS8+ZzEzt1wI2tQeapIBpPUYV81V610uB/e06m+9yo9t5w4fZj1yvqhkiBgwO4u8d7szkMnr/rlCItGnBXJ4V0QxxOrdByFQDksE4Bi3MAAA=",
  "/assets/photos/soir-poulet-braise.jpg":
    "data:image/webp;base64,UklGRq4AAABXRUJQVlA4IKIAAAAQBACdASoQABMAPu1iqU2ppaOiMAgBMB2JbACdMoAlsBBfuNysVTKNQADKe/KqWU60IvrMd+cLd5Z4wJ+xxbvbgSq/qftYQb9dojMqtVFGTu1Mn4yijgypJNS3+j6+5WZkjB2Vj1YMNh5iFbyOHQSpnbXyvDmLBN1xG3D3Tj3xTlm5FfR8S+c5fmAB7YJtsqztvKwIff6qwM5m80wEfwAAAAA=",
  "/assets/photos/soir-plateau-partage.jpg":
    "data:image/webp;base64,UklGRqIAAABXRUJQVlA4IJYAAACwBACdASoQABIAPu1iqU2ppaOiMAgBMB2JbACdMoJYBhf4tk9GHcy7uiveXIiAAOJfMwH/qt8B6jvsqEw86bsgFvLsjnVWYiMClLReZ8PkpdouD0B9p1273hMphAgKaxwUXp3AvxB9RmJb7NuowoKAami3SmRibyINUob8D1L8OXsz5uLJOy5KjucTLi50yQ0mUJh+AAA=",
  "/assets/photos/soir-amis-cocktails.jpg":
    "data:image/webp;base64,UklGRoIAAABXRUJQVlA4IHYAAACQAgCdASoQAAsAA4BaJZACdAYs3zF8UJhix5NGaAD2vmH5NJlF0+PzTF5yAQ8pJD9u4hcfNfe28/nD861qeY5D4oZbaOv5YwjXZh/kyguJHiVml8JznhExaLp0mokHdMHum8LlHOiineRqH19B6bLoRpjXYAAA",
  "/assets/photos/evenement-plateau.jpg":
    "data:image/webp;base64,UklGRogAAABXRUJQVlA4IHwAAABwAgCdASoQAA8AA4BaJbACdAYu5sRrkY+70fEAAP7ameKFGIVILO3kYx08D83rsLQzlteF8W5QjpnoQkDqjgE/FupMryG2jD6C9q//rbUyuqnF8nhMK1gA6iVVOzenbWFzH6hJp7UGqss5L4NB9AHRfvA4oWPa+Pg7wXAA",
  "/assets/photos/evenement-grill.jpg":
    "data:image/webp;base64,UklGRmAAAABXRUJQVlA4IFQAAAAQAgCdASoQAAkAA4BaJQBOgB7HE9duf/8gAP7pXwgUEzMGU2BIPVJObkPfZB0NXH4ludYZX6jcFk47WNrM693MkjDlNEb2+x85DGcZCakIQiQhAAA=",
  "/assets/photos/service-terrasse.jpg":
    "data:image/webp;base64,UklGRrQAAABXRUJQVlA4IKgAAACQBACdASoQABgAPu1iqU2ppaOiMAgBMB2JYgCdMoAlrRJ5edXEkH+WkcFWwsAA/tAbY28mOVYerzXkcBAoWrcEQ/ExeeD9iqum7QnWZcW7qMeVmvEfvmo0zCH/fcykntKaq28ntwuNYVv5vLQKjNvtNJSqGNEYluzDK5DacdUS2fzHCE/8QTP6ftRg4tO+j8c/I+yIXwgrbfVvbHwCygygITB/gB22AAA=",
  "/assets/photos/service-comptoir.jpg":
    "data:image/webp;base64,UklGRtAAAABXRUJQVlA4IMQAAACQBACdASoQABgAPu1iqU2ppaOiMAgBMB2JYgCdMoM20+qCW98m1PW9kmeKFQAA/uleFk/jF9wE5rAOR14Q1tcKnGL5W22JG04QLki4w71vKfvZnsCYTH7r8z31zMXP1rVdoFIrpu/14vZnnj8NxOSegZ3bY0CKGABIzQUY89wxG1UfTRH+6NM56BR8pMBUEbaYpWRn5eITzkG06nhXgYBJ0dWfpzpOV/cpDYmejVwhKmjy1qqGSP5IzIcRqD635bNZlAAA",
  "/assets/photos/service-flamme.jpg":
    "data:image/webp;base64,UklGRvwAAABXRUJQVlA4IPAAAADwBQCdASoQACIAPt1Wo02opKMiNUgBEBuJbACdMoR5h1JTKGkAHkl1/X8XE25DyJIxkH6C8nvoAAD3T6KCRkJi7j1LWAtqFx8OuRQO3FqCtmK8YqWVXZ02lv7scM3/1S22teGeMcK3tGoj6WBKjVYNWFLXQx8v+DIMVPVA1goX5pRfXOiosOZtdIveAmp/AAyUHbhUIsnC1Ki68XfOsjJC+xSjUAVtQAgkBsPT8uWz+CUg41e0tuqgsg3OdQkeaaarmXX6nCMU+2syw8qy3v1b+r3XjX5Ca2dNX5gt9sQcmAMXpU2VHzF9LY5PEMUAAAA=",
  "/assets/photos/livraison-sac.jpg":
    "data:image/webp;base64,UklGRn4AAABXRUJQVlA4IHIAAAAQAgCdASoQAAsAA4BaJbACdAYv/irwCOcAAP7tYcOtc5BYFGOE9PAOZhiD2exBOP3ACQjvI8gCMw2I9bng40R46/dgK4836pd3/ue4LxnQBHz0aVEBqxCSvTg2R89u7lV2KESZtrMP+1nP2EF9qvMAAAA=",
  "/assets/photos/livraison-boite.jpg":
    "data:image/webp;base64,UklGRr4AAABXRUJQVlA4ILIAAACwBACdASoQABgAPu1iqU2ppaOiMAgBMB2JZgCsAYw6wFr+D9L+FlfXABWCh9YgAP7w2teCQxbGccGwEKbGeZTs439tJth/L/3z2jUZtFCRexNde5C4XWlFypbJWxcoVvjTcpJoOuWSYG+ybSIYvt+V2iBl6YJeDGAKhW9VJDC3fEjkWeu3x8zYihPmlRZBemUqc3jSrr7Sz3Va6dZIX9oJ/wKJCnZ3r3/m743WtYub+sgA",
};
