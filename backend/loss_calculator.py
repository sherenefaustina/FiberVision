import numpy as np

def calculate_absorption_loss(wavelength, length, fiber_type):
    if wavelength < 900:
        alpha = 2.0
    elif wavelength < 1310:
        alpha = 0.35
    else:
        alpha = 0.2

    # Multipliers per fiber type
    multipliers = {
        'singlemode':   1.0,
        'multimode':    1.3,
        'step_index':   1.5,
        'graded_index': 1.1,
        'pof':          8.0,   # Plastic OF — very high absorption
        'pcf':          0.9,   # Photonic Crystal — slightly lower
        'dsf':          0.85,  # Dispersion Shifted — optimized
    }
    alpha *= multipliers.get(fiber_type, 1.0)
    return round(alpha * length, 4)


def calculate_scattering_loss(wavelength, length, fiber_type):
    wavelength_um = wavelength / 1000
    A = 0.78

    rayleigh_factors = {
        'singlemode':   1.0,
        'multimode':    1.2,
        'step_index':   1.6,
        'graded_index': 1.15,
        'pof':          5.0,
        'pcf':          0.85,
        'dsf':          0.9,
    }
    factor = rayleigh_factors.get(fiber_type, 1.0)
    alpha_s = (A / (wavelength_um ** 4)) * factor
    return round(alpha_s * length, 4)


def calculate_bending_loss(bend_radius, n_core, n_cladding, length, fiber_type):
    NA = np.sqrt(max(n_core**2 - n_cladding**2, 0))
    if bend_radius <= 0 or NA <= 0:
        return 0.0

    bend_sensitivity = {
        'singlemode':   1.0,
        'multimode':    0.7,
        'step_index':   1.4,
        'graded_index': 0.85,
        'pof':          0.5,
        'pcf':          1.2,
        'dsf':          0.95,
    }
    sensitivity = bend_sensitivity.get(fiber_type, 1.0)
    loss = (10 / bend_radius) * (1 / NA) * sensitivity
    return round(loss * length * 0.01, 4)


def calculate_core_cladding_loss(n_core, n_cladding, length, fiber_type):
    delta = (n_core - n_cladding) / n_core

    cc_factors = {
        'singlemode':   0.05,
        'multimode':    0.08,
        'step_index':   0.12,   # sharp boundary → higher loss
        'graded_index': 0.04,   # smooth gradient → lower loss
        'pof':          0.15,
        'pcf':          0.03,
        'dsf':          0.045,
    }
    factor = cc_factors.get(fiber_type, 0.05)
    loss = 0.5 * delta * 10 * factor * length
    return round(loss, 4)


def get_total_loss(fiber_type, length, wavelength, bend_radius, n_core, n_cladding):
    absorption  = calculate_absorption_loss(wavelength, length, fiber_type)
    scattering  = calculate_scattering_loss(wavelength, length, fiber_type)
    bending     = calculate_bending_loss(bend_radius, n_core, n_cladding, length, fiber_type)
    core_clad   = calculate_core_cladding_loss(n_core, n_cladding, length, fiber_type)
    total       = round(absorption + scattering + bending + core_clad, 4)

    return {
        "absorption":    round(absorption, 3),
        "scattering":    round(scattering, 3),
        "bending":       round(bending, 3),
        "core_cladding": round(core_clad, 3),
        "total":         total
    }