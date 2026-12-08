// Format thời gian từ chuỗi về hiển thị cho người dùng
export function formatDate(dateString: string): string {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '';

    return new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

// Dùng chữ cái làm avt tạm
export function getInitials(name: string): string {
    const letters = name.trim().split(/\s+/).filter(Boolean);
    if (letters.length === 0) return '?';
    if (letters.length === 1) return letters[0].slice(0, 2).toUpperCase();
    return `${letters[0][0]}${letters[letters.length - 1][0]}`.toUpperCase();
}