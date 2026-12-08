---
name: Photon transport
num: 3905
shelf: science
code: T1505
section: biophysics-and-medical-physics
title: "Photon transport: Monte Carlo light in tissue layers and gamma-ray slab transmission online"
seoDescription: "Monte Carlo photon transport: light in layered tissue (reflectance, transmittance, absorption, fluence, diffusion theory) and gamma-ray slab build-up."
summary: "Follow millions of photons through layered tissue (absorption, scattering, anisotropy, refractive index) to get diffuse reflectance, transmittance, absorption against depth and a fluence map, or through a slab for gamma rays with Compton scattering and build-up."
status: live
ads: true
order: 3905
icon: sliders
works: offline
updated: 2026-12-08
related: [gamma-shielding, ultrasound-calculator, special-functions, gaussian-beam, mie-scattering, qed-scattering]
sources:
  - "Light: Wang, Jacques and Zheng (1995), Computer Methods and Programs in Biomedicine 47, 131 (the MCML method: Henyey-Greenstein scattering, Fresnel boundaries, roulette). Henyey and Greenstein (1941), Astrophys. J. 93, 70. Diffusion theory: Farrell, Patterson and Wilson (1992), Medical Physics 19, 879."
  - "Gamma rays: Klein and Nishina (1929), Z. Phys. 52, 853 (cross section); Kahn (1956) rejection sampling of the Compton angle; Beer-Lambert attenuation. Checked against Chandrasekhar's H-function (isotropic half-space), an independent numpy Monte Carlo, and scipy numerical integration of Klein-Nishina."
  - "Tissue and attenuation numbers typed into the examples are rounded illustrations. Look up real values for your material (for gamma rays, the NIST XCOM tables) and check the official source."
flow:
  - { icon: pencil, label: "Layers" }
  - { icon: play, label: "Run" }
  - { icon: curve, label: "Plots" }
  - { icon: check, label: "Checks" }
---

## What it does

This tool does the everyday jobs people open MCML (the Monte Carlo for multi-layered media) or a small gamma-transport script for. In **light mode** it follows many photon packets through a stack of tissue layers. Each layer has a refractive index, an absorption coefficient, a scattering coefficient, an anisotropy g and a thickness. You get the **diffuse reflectance**, the **transmittance**, the **fraction absorbed**, how absorption falls with **depth**, a **fluence map** in depth and distance from the beam, and the **radial reflectance** compared with diffusion theory. In **gamma mode** you type the photoelectric, Compton and pair-production coefficients of a material and the tool sends photons through a slab, giving the uncollided beam (Beer-Lambert), everything that comes out (including scattered photons), the **build-up factor** and the energy that is absorbed or reflected.

The simulation runs in a background worker in your browser, so the page stays responsive; there is a Stop button and results appear as batches finish. Nothing is sent anywhere. For shielding numbers with tabulated coefficients use [[gamma-shielding]]; for sound in tissue see [[ultrasound-calculator]]; for beams in free space see [[gaussian-beam]].

## How to use it

1. Choose an example. The first is a half-space of tissue with μa = 1/cm, μs = 100/cm and g = 0.9 and no index mismatch.
2. Edit the layers, one per line, top first: n, μa, μs, g, thickness in cm (or inf for the bottom layer). Set the refractive index above and below, the beam radius (0 is a pencil beam) and the number of photons.
3. Press **Run**. Read reflectance, transmittance and absorption with their statistical errors, then the plots. Stop ends the run and keeps the batches done so far.
4. For gamma rays, switch to **Gamma rays**, type the energy, the three coefficients per cm and the thickness.
5. Download the data (CSV), a figure (PNG) or a report as PDF or Word.

## What each setting does

- **μa and μs**: the chance per cm of being absorbed or scattered. Their sum is the interaction coefficient; 1/(μa + μs) is the mean free path.
- **g**: the mean cosine of the scattering angle in the Henyey-Greenstein phase function. Tissue is forward-scattering, g near 0.8 to 0.95.
- **n**: the refractive index. A step in n at a surface reflects part of the light (Fresnel) and, going from high to low n at a steep angle, traps it by total internal reflection.
- **Photons**: more photons mean smaller errors. The error shown is the standard error of the mean over 10 batches.
- **Plot depth and radius**: the area the fluence map covers. Automatic is usually fine.

## The method

A photon packet has a weight 1. It takes a random step of length -ln(ξ)/(μa + μs). At each interaction it deposits the fraction μa/(μa + μs) of its weight, then turns by an angle sampled from the Henyey-Greenstein function. At a boundary, it is reflected or refracted with probability from the Fresnel equations. When the weight drops below 0.0001 a roulette keeps it with probability 0.1 (weight times 10) or ends it, which saves time without bias. Packets that leave through the top add to the diffuse reflectance, through the bottom to the transmittance. For gamma rays each photon takes exponential steps; at an interaction it is absorbed (photoelectric or pair) or Compton-scattered with the Klein-Nishina energy and angle. The diffusion curve is the Farrell, Patterson and Wilson solution for a semi-infinite medium.

## Worked example

The default half-space (μa = 1, μs = 100, g = 0.9, n = 1 on both sides) gives a diffuse reflectance of 0.400 to 0.401 with 100 thousand photons (error about 0.001); an independent numpy Monte Carlo with two million photons gives 0.4009. Raise the tissue index to 1.4 and the reflectance falls to 0.252, with a specular part of 0.0278 = ((1.4 - 1)/(1.4 + 1))², again matching the independent run (0.2517). For isotropic scattering with μa = 10, μs = 90 the result is 0.4149 to within the error, the same as Chandrasekhar's H-function gives (0.41495). With no scattering, μa = 2/cm and a 0.5 cm slab, the transmittance is exp(-1) = 0.368. In gamma mode, a water-like slab (μ = 0.0707/cm at 1 MeV) 30 cm thick has an uncollided fraction exp(-2.12) = 0.120, yet about 0.385 of the photons come out, a build-up factor of 3.2.

## Limits

MCML itself also handles arbitrary beam profiles, time-resolved output and exit-angle distributions; this tool offers pencil and flat beams and the maps above. It is a slab (infinite in width), light is unpolarised, and there is no fluorescence or Doppler physics. The gamma part is a broad beam on a slab with photoelectric, incoherent Compton and pair absorption: no coherent (Rayleigh) scattering, no fluorescence, no annihilation photons, and no electron transport (energy given to electrons is counted as absorbed on the spot). Real codes such as Geant4 or EGS do full electron-photon showers.

## FAQs

**Why does the answer change slightly each time?** It is random. The same seed gives the same result; more photons shrink the error as one over the square root of their number.

**Why is there no transmittance for a half-space?** Nothing reaches an infinite bottom; the light is absorbed or comes back.

**Which value should I trust, the Monte Carlo or the diffusion theory?** Monte Carlo is exact for the model. Diffusion theory is fast but fails close to the beam, near boundaries and when absorption is not small.

**Are the example tissue numbers real?** They are rounded, illustrative values. Use measured values for your tissue and wavelength.
