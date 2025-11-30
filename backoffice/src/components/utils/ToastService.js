// src/services/toastService.js (Updated)

import { toast as defaultToast } from 'react-toastify';

// This will hold the correct, working instance of the toast function
let registeredToast = defaultToast;

// Function to register the working instance from the App root
export const initializeToastService = (toastInstance) => {
    registeredToast = toastInstance;
};

export const toastService = {
    success: (message) => {
        registeredToast.success(message);
        console.log(`In toast service: ${message}`);
    },
    error: (message) => registeredToast.error(message),
    info: (message) => registeredToast.info(message),
};