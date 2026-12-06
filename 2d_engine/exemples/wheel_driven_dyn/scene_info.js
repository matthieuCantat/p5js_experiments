import { get_objs } from "../../template/scene_info_objs_utils.js";

//____________________________OBJS HIERARCHY
var hierarchy = {
    "root": {
        "m": [0,0,0,1,1],
        "wheel": {
            "m": [0, 0, 0, 1, 1],

        },
        "driver": {
            "m": [0, 0, 0, 1, 1],
        },
        "wheel_rotate_value": {
            "m": [0, 0, 0, 1, 1],
        },
        "wheel_aMomentum_value": {
            "m": [0, 0, 0, 1, 1],
        },
    }
}


var shapes = {
    "wheel" : {
        shapes : [
            {
                m_local : [0, 0, 0, 150, 150],
                color: [50,50,100],
                type : 'circle',
                stroke_color: "black",
                stroke_width: 5,
            }
        ],
        interaction_shapes: [
            {
                m : [0, 0, 0, 150, 150],
                type: "circle",
            }
        ],
    },
    "driver" : {
        shapes : [
            {
                m_local : [0, 150, 0, 15, 70],
                color: "red",
                type : 'rectangle',
                stroke_color: "black",
                stroke_width: 5,
            }
        ],
        interaction_shapes: [
            {
                m : [0, 150, 0, 15, 70],
                type: "circle",
            }
        ],
    },
    "wheel_rotate_value" : {
        shapes : [
            {
                m : [0, 300, 0, 5, 5],
                color: "blue", 
                type : 'text',
                "text": "0.0",
            },
            {
                m : [-180, 300, 0, 5, 5],
                color: "blue", 
                type : 'text',
                "text": "rotation:",
            }
        ], 
    },
    "wheel_aMomentum_value" : {
        shapes : [
            {
                m : [0, 250, 0, 5, 5],
                color: "red", 
                type : 'text',
                "text": "0.0",
            },
            {
                m : [-200, 250, 0, 5, 5],
                color: "red", 
                type : 'text',
                "text": "aMomentum:",
            }
        ], 
    },           
}

var options = {
    "wheel" : {},
    "driver" : {},
}

options["wheel"]["transform_settings"] = {
    parent_limit_space : false,
    translate_limits: [[0,0],[-0,0]],
    //rotate_limits: [0,0],
}
options["wheel"]["interaction_settings"] = {
    "enable": true,
    "coef": 0.2,
    "rotate_resolution_priority": 1.0,
    "radius_threshold": 0,
    "do_translation": true,
    priority : 1,
}
options["wheel"]["dyn_settings"] = {
    'enable':true,
    'mass':1,
    'friction_translate':0.01,
    'friction_rotate':0.001,
    'speed_limit_translate': 3000,
    'speed_limit_rotate':10.3,		
}
options["wheel"]["debug"] = {
    "shape_interaction_visibility": true,
}



options["driver"]["transform_settings"] = {
    parent_limit_space : false,
    translate_limits: [[0,0],[-0,0]],
    rotate_limits: [0,180],
}
options["driver"]["interaction_settings"] = {
    "enable": true,
    "coef": 0.2,
    "rotate_resolution_priority": 1.0,
    "radius_threshold": 0,
    "do_translation": true,
    priority : 1,
}
options["driver"]["dyn_settings"] = {
    'enable':true,
    'mass':1,
    'friction_translate':0.01,
    'friction_rotate':0.01,
    'speed_limit_translate': 3000,
    'speed_limit_rotate':1000.3,		
}
options["driver"]["debug"] = {
    "shape_interaction_visibility": true,
}



export var scene_info = {
    "objs": get_objs(hierarchy, shapes, options ),          
    "cns": [],
    "eventActions":[],
}



// TRAPS ROTATE
scene_info.cns = [
    {
        mode: 'expression',
        ROT : [ 'driver', 'trsf.get_local_modif().getRotation()' ],
        condition :  '(( 1 < ROT )&&( ROT < 179 ))',
        expression : ' ROT ',
        out : [ 'wheel', 'trsf.set_local_modif_rotationDeg()' ],
    },

    // VISUALIZATION
    {
        mode: 'expression',
        A : [ 'wheel', 'trsf.get_local_modif().getRotation()' ],
        expression : 'ctx.float_to_string( ctx.round( A , 1 ) )',
        out : [ 'wheel_rotate_value', 'args.shapes[0].text'],
    }, 	
    {
        mode: 'expression',
        A : [ 'wheel', 'trsf.dyn_data.angular_momentum' ],
        expression : 'ctx.float_to_string( ctx.round( A , 1 ) )',
        out : [ 'wheel_aMomentum_value', 'args.shapes[0].text'],
    }, 		
]

