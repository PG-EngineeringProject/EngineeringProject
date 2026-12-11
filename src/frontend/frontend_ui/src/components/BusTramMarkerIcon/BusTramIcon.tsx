import "./BusTramIcon.css"
import "../MarkerPlaceComponents/MarkerPlaceComponent.css";
import {BusFront, TramFront} from "lucide-react";

interface BusTramIconProps {
    size?: number | null;
}

function BusTramIcon({size = null}: BusTramIconProps) {
    return (
        <div className="icon">
            {size &&
                <>
                    <TramFront size={size} className="right-icon-side tram-marker"/>
                    <BusFront size={size} className="left-icon-side bus-marker"/>
                </>
            }
            {!size &&
                <>
                    <TramFront className="right-icon-side tram"/>
                    <BusFront className="left-icon-side bus"/>
                </>
            }
        </div>
    );
}

export default BusTramIcon