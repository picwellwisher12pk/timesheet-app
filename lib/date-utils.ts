/**
 * Formats a date range into a human-readable string
 * @param startDate Start date as string or Date object
 * @param endDate End date as string or Date object
 * @returns Formatted date range string (e.g., "1-7 October 2024" or "28 September - 4 October 2024")
 */
export function formatDateRange(startDate: string | Date, endDate: string | Date): string {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const month = start.toLocaleString('default', { month: 'long' });
    const startDay = start.getDate();
    const endDay = end.getDate();
    const year = start.getFullYear();

    // Format: "1-7 October 2024" or "28 September - 4 October 2024"
    if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
        return `${startDay} - ${endDay} ${month} ${year}`;
    } else {
        const endMonth = end.toLocaleString('default', { month: 'long' });
        if (start.getFullYear() === end.getFullYear()) {
            return `${startDay} ${month} - ${endDay} ${endMonth} ${year}`;
        } else {
            return `${startDay} ${month} ${start.getFullYear()} - ${endDay} ${endMonth} ${end.getFullYear()}`;
        }
    }
}

/**
 * Gets a short date label (e.g., "Jan 21")
 * @param date Date as string or Date object
 * @returns Formatted date string with month and day
 */
export function getShortDateLabel(date: string | Date): string {
    const d = new Date(date);
    const month = d.toLocaleString('default', { month: 'short' });
    const day = d.getDate();

    return `${month} ${day}`;
}

/**
 * Gets the week dates between start and end date
 * @param startDate Start date as string or Date object
 * @param endDate End date as string or Date object
 * @returns Array of objects with date and label properties
 */
export function getWeekDates(startDate: string | Date, endDate: string | Date): { date: string; label: string }[] {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const dates: { date: string; label: string }[] = [];

    const diffInDays = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

    for (let i = 0; i <= diffInDays; i++) {
        const currentDate = new Date(start);
        currentDate.setDate(start.getDate() + i);

        dates.push({
            date: currentDate.toISOString().split('T')[0],
            label: getShortDateLabel(currentDate)
        });
    }

    return dates;
}
