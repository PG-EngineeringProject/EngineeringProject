import {BikeIcon, BusFront, EllipsisIcon, FootprintsIcon, TramFront} from "lucide-react";
import '../components/ConnectionComponent/ConnectionComponent.css';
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

