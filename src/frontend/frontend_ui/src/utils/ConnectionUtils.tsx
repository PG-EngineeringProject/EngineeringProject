import {BikeIcon, BusFront, EllipsisIcon, FootprintsIcon, TramFront} from "lucide-react";
import '../components/ConnectionComponent/ConnectionComponent.css';
export function getIcon(mode:string){
    switch(mode){
        case 'WALK':
            return <FootprintsIcon color="var(--foot-color)"/>
        case 'BUS':
            return <BusFront color={"var(--bus-color)"}/>
        case 'TRAM':
            return <TramFront color={"var(--tram-color)"}/>
        case 'BICYCLE':
            return <BikeIcon color="var(--bike-color)"/>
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

