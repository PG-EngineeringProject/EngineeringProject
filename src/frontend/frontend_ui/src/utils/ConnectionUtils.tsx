import {BikeIcon, BusFront, EllipsisIcon, FootprintsIcon, TramFront} from "lucide-react";
import '../components/ConnectionComponent/ConnectionComponent.css';
import moment from 'moment';
export function getIcon(mode:string){
    switch(mode){
        case 'WALK':
            return <FootprintsIcon color="yellow"/>
        case 'BUS':
            return <BusFront color={"blue"}/>
        case 'TRAM':
            return <TramFront color={"red"}/>
        case 'BICYCLE':
            return <BikeIcon color="#fab14d"/>
        default:
            return <EllipsisIcon/>
    }
}

export function getEllipsis(type:string){
    switch(type){
        case 'source':
            return <div id={"source-ellipse-icon"} className={"ellipse"}></div>
        case 'destination':
            return <div id={"destination-ellipse-icon"} className={"ellipse"}></div>
        case 'transit':
            return <div style={{height:"10%"}} id={"transit-ellipse-icon"} className={"ellipse"}></div>
    }
}

export function includeDelay(departureTime : number, delay : number){
    const depMoment = moment.duration(departureTime).add(delay, 'minutes');
    return Number.parseInt(depMoment.asMinutes().toFixed());
}

export function getDelay(delay: string) : number{
    const delayInMinutes = moment.duration(delay).asMinutes().toFixed();
    return Number.parseInt(delayInMinutes);
}

//Returns time from date in display-ready format
//TODO https://www.geeksforgeeks.org/javascript/how-to-round-up-round-down-a-moment-to-nearest-minute/
export function extractHour(dateTime : string) : string{
    const date = moment(dateTime);
    const rounded = date.seconds() > 30 ? 1 : 0;
    date.seconds(0)
    return date.add(rounded, 'minute').format('HH:mm');
}

//Returns time difference between two moments
export function getTimeDiff(
    timeA: string | undefined,
    timeB: string | undefined
): number {
    if (!timeA || !timeB) {
        return 0;
    }
    const dateA = moment(timeA);
    const dateB = moment(timeB);
    let diff: moment.Duration;
    let durInSeconds: number;
    if (dateA.isBefore(dateB)) {
        diff = moment.duration(dateB.diff(dateA));
        durInSeconds = diff.asSeconds();
        return Math.floor(durInSeconds / 60) + (durInSeconds % 60 > 30 ? 1 : 0);
    } else {
        diff = moment.duration(dateA.diff(dateB));
        durInSeconds = diff.asSeconds();
        return (
            (Math.floor(durInSeconds / 60) + (durInSeconds % 60 > 30 ? 1 : 0)) * -1
        );
    }
}

export function areDayEquals(timeA: string, timeB: string): boolean {
    const dateA = moment(timeA);
    const dateB = moment(timeB);
    return dateA.day() == dateB.day();
}

export function formatDate(date: string): string {
    const d = moment(date);
    return d.format('DD.MM.yyyy');
}



//Returns moment 'minutes' later from 'date'
export function addMinutes(date : string, minutes : number){
    const dateObject = moment(date);
    dateObject.minutes(dateObject.minutes() + minutes);
    return dateObject.toISOString();
}
