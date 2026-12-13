

export var windmill_glow = {
    "default_settings":
    {
        "in_tan" : { "orient" : "flat", "length" : "auto8"},
        "out_tan" : { "orient" : "flat", "length" : "auto8"},
        "loop" : 0,
        "loop_mode" : "loop",// loop pingpong
        "loop_range_mode" : "obj",//"attr"
        "offset":0,
    },
}

/////////////////////////////////////////////////////
//////////////////////////////////////// INIT
/////////////////////////////////////////////////////


let obj_names_rectangles = [
    "rectangle_translate_top", 
    "rectangle_translate_left", 
    "rectangle_translate_down", 
    "rectangle_translate_right"
]


let obj_names_trap = [
    "trap_topRight", 
    "trap_downRight", 
    "trap_downLeft", 
    "trap_topLeft"]


/////////////////////////////////////////////////////
//////////////////////////////////////// FIRST PHASE
/////////////////////////////////////////////////////


let tA = 0 
let tB = 10
let tC = 20

let dA = 5
let dB = 10


windmill_glow["round_center"] = {
    "scaleX" : [
        { "t" : tA   , "v" : 1 },
        { "t" : tB   , "v" : 1.2 },
        { "t" : tC  , "v" : 1 },           
    ],
    "scaleY" : [
        { "t" : tA   , "v" : 1 },
        { "t" : tB   , "v" : 1.2 },
        { "t" : tC  , "v" : 1 },           
    ],
    "colorR" : [
        { "t" : tA      , "v" : 255 },
        { "t" : tB      , "v" : 255 },
        { "t" : tC      , "v" : 255 },
    ],
    "colorG" : [
        { "t" : tA      , "v" : 255 },
        { "t" : tB      , "v" : 255 },
        { "t" : tC      , "v" : 255 },
    ],
    "colorB" : [
        { "t" : tA      , "v" : 0 },
        { "t" : tB      , "v" : 255 },
        { "t" : tC      , "v" : 0 },
    ],   
    "strokeSize" : [
        { "t" : tA , "v" : 1 },
        { "t" : tB , "v" : 3 },
        { "t" : tC , "v" : 1 },
    ], 
    
    "colorStrokeR" : [
        { "t" : tA      , "v" : 0 },
        { "t" : tB      , "v" : 255 },
        { "t" : tC      , "v" : 0 },
    ],
    "colorStrokeG" : [
        { "t" : tA      , "v" : 0 },
        { "t" : tB      , "v" : 255 },
        { "t" : tC      , "v" : 0 },
    ],
    "colorStrokeB" : [
        { "t" : tA      , "v" : 0 },
        { "t" : tB      , "v" : 255 },
        { "t" : tC      , "v" : 0 },
    ],       
          

}




for( let i = 0 ; i < obj_names_rectangles.length ; i++ )
{
    let n = obj_names_rectangles[i]
    windmill_glow[n] = {}
    windmill_glow[n]["scaleX"] = [
        { "t" : tA+dA      , "v" : 1 },
        { "t" : tB+dA      , "v" : 1.2 },
        { "t" : tC+dA      , "v" : 1 },
    ]
    windmill_glow[n]["scaleY"] = [
        { "t" : tA+dA      , "v" : 1 },
        { "t" : tB+dA      , "v" : 1.2 },
        { "t" : tC+dA      , "v" : 1 },
    ]
    windmill_glow[n]["strokeSize"] = [
        { "t" : tA+dA , "v" : 1 },
        { "t" : tB+dA , "v" : 3 },
        { "t" : tC+dA , "v" : 1 },
    ]  
    windmill_glow[n]["colorStrokeR"] = [
        { "t" : tA+dA      , "v" : 0 },
        { "t" : tB+dA      , "v" : 255 },
        { "t" : tC+dA      , "v" : 0 },
    ]
    windmill_glow[n]["colorStrokeG"] = [
        { "t" : tA+dA      , "v" : 0 },
        { "t" : tB+dA      , "v" : 255 },
        { "t" : tC+dA      , "v" : 0 },
    ]
    windmill_glow[n]["colorStrokeB"] = [
        { "t" : tA+dA      , "v" : 0 },
        { "t" : tB+dA      , "v" : 255 },
        { "t" : tC+dA      , "v" : 0 },
    ]       

}



for( let i = 0 ; i < obj_names_trap.length ; i++ )
{
    let n = obj_names_trap[i]
    windmill_glow[n] = {}
    windmill_glow[n]["scaleX"] = [
        { "t" : tA+dB      , "v" : 1 },
        { "t" : tB+dB      , "v" : 1.2 },
        { "t" : tC+dB      , "v" : 1 },
    ]
    windmill_glow[n]["scaleY"] = [
        { "t" : tA+dB      , "v" : 1 },
        { "t" : tB+dB      , "v" : 1.2 },
        { "t" : tC+dB      , "v" : 1 },
    ]
    windmill_glow[n]["colorR"] = [
        { "t" : tA+dB      , "v" : 255 },
        { "t" : tB+dB      , "v" : 255 },
        { "t" : tC+dB      , "v" : 255 },
    ]
    windmill_glow[n]["colorG"] = [
        { "t" : tA+dB      , "v" : 0 },
        { "t" : tB+dB      , "v" : 255 },
        { "t" : tC+dB      , "v" : 0 },
    ]
    windmill_glow[n]["colorB"] = [
        { "t" : tA+dB      , "v" : 0 },
        { "t" : tB+dB      , "v" : 255 },
        { "t" : tC+dB      , "v" : 0 },
    ]
    windmill_glow[n]["strokeSize"] = [
        { "t" : tA+dB , "v" : 1 },
        { "t" : tB+dB , "v" : 2 },
        { "t" : tC+dB , "v" : 1 },
    ]      
    windmill_glow[n]["colorStrokeR"] = [
        { "t" : tA+dB      , "v" : 0 },
        { "t" : tB+dB      , "v" : 255 },
        { "t" : tC+dB      , "v" : 0 },
    ]
    windmill_glow[n]["colorStrokeG"] = [
        { "t" : tA+dB      , "v" : 0 },
        { "t" : tB+dB      , "v" : 255 },
        { "t" : tC+dB      , "v" : 0 },
    ]
    windmill_glow[n]["colorStrokeB"] = [
        { "t" : tA+dB      , "v" : 0 },
        { "t" : tB+dB      , "v" : 255 },
        { "t" : tC+dB      , "v" : 0 },
    ]            
    
}
    