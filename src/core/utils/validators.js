export function isValidEmail(email) {
     return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidDNI(dni) {
     return /^\d{8}$/.test(dni);
}

export function isValidPhone(phone) {
     return /^9\d{8}$/.test(phone);
}

export function isRequired(value) {
     if (typeof value === "string") return value.trim().length > 0;
     return value !== null && value !== undefined;
}

export function minLength(value, min) {
     return typeof value === "string" && value.length >= min;
}

export function maxLength(value, max) {
     return typeof value === "string" && value.length <= max;
}
