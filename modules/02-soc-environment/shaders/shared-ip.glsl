float around = length(vW.xz - uFocus.xz * 0.75), pool = smoothstep(9.6, 2.2, around); pool = pool * 0.86 + 0.14 * smoothstep(5.9, 5.5, around);
