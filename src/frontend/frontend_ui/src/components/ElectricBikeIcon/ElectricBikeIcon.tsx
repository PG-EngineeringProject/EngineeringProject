import "./ElectricBikeIcon.css"
import {Bike, Zap} from 'lucide-react';

export const ElectricBikeIcon = ({size = 24}: { size?: number }) => {
    return (
        <div className="electric-bike-icon-wrapper" style={{width: size, height: size}}>
            <Bike size={size}/>
            <div className="zap-badge">
                <Zap size={size * 0.45} fill="currentColor"/>
            </div>
        </div>
    );
};