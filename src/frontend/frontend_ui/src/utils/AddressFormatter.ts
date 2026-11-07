export function formatAddress(address: string): string[] {
    let formatted = address.replace(/aleja/gi, "Al.");

    formatted = formatted.replace(/generała/gi, "gen.");

    formatted = formatted.replace(/(?<!,\s*)\b(\d{2}-\d{3})\b/, ", $1");

    const splitted = formatted
        .split(",")
        .map(part => part.trim())
        .filter(Boolean);

    return splitted;
}