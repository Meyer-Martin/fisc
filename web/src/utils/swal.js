import Swal from "sweetalert2";

export function displaySuccessMessage(message) {
    Swal.fire({
        position: 'top-end',
        icon: 'success',
        title: message,
        showConfirmButton: false,
        timer: 1500
    });
}

export function displayErrorMessage(message, detail) {
    Swal.fire({icon: 'error', title: message, text: detail});
}

export async function confirmAction(title, text) {
    const result = await Swal.fire({
        icon: 'warning', title, text,
        showCancelButton: true, confirmButtonText: 'Supprimer', cancelButtonText: 'Annuler'
    });
    return result.isConfirmed;
}
