//return yesterday's date in YYYY-MM-DD format
function getYesterdaysDate() {
    let date = new Date();
    date = adjustForTimezone(date);
    while(!isBusinessDay(date)) {
        date = new Date(date.setDate(date.getDate() - 1));
    }
    let day = date.getDate();
    let month = date.getMonth() + 1;
    let year = date.getFullYear();
    return `${year}-${month}-${day}`;
}

function adjustForTimezone(date) {
    let offset = date.getTimezoneOffset() * 60000;
    date = new Date(date.getTime() - offset);
    return date;
}

function isBusinessDay(date) {
    let day = date.getDay();
    if (day == 0 || day == 6) {//if its the weekened, return false
        return false;
    }
    return true;
}

//returns a string like getYesterDayDate()
function decreaseByDay(date) {
    let parsedDate = new Date(Date.parse(date));
    parsedDate = adjustForTimezone(parsedDate);
    while(!isBusinessDay(parsedDate)) {
        parsedDate = new Date(parsedDate.setDate(parsedDate.getDate() - 1));
    }
    let day = parsedDate.getDate();
    let month = parsedDate.getMonth() + 1;
    let year = parsedDate.getFullYear();
    return `${year}-${month}-${day}`;
}

module.exports = {
    getYesterdaysDate,
    isBusinessDay,
    decreaseByDay
}