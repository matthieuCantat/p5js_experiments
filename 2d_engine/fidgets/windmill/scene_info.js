
import { get_windmill_objs } from "../../assets/windmill.js";
import { draw_anim_curve } from '../../template/scene_info_objs_utils.js'
import Matrix2d from "../../utils/matrix2d.js";


export var scene_info = {
    "objs": get_windmill_objs(),          
    "cns": [],
    "eventActions":[],
}


let BUFFER = 0.01
let AFTER_0 = 0 + BUFFER
let BEFORE_1 = 1 - BUFFER
let AFTER_1 = 1 + BUFFER
//____________________________ CNS
scene_info.cns = [


/////////////////////////////////////////////////////////////////
/////////////////////////////////// INTERACTION - TRANSFORM LIMIT
/////////////////////////////////////////////////////////////////

//__________________________________user_interaction_A - TRANSFORM LIMIT - ROTATE

// ROTATION LIMIT


// ROTATE LIMITS
{
    mode: 'expression',
    TY : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateY()', ' x / -70 ' ],
    ROT_BEFORE_HALF : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()', ' ( x / 270 ) < 0.5 ' ],
    condition : ' ROT_BEFORE_HALF ',
    expression : ` TY < ${BEFORE_1} ? [0,0] : [0,270] `, // isBefore
    out : [ 'user_interaction_A', 'trsf.transform_limit_args.rotate_limits' ],
},
{
    mode: 'expression',
    TX : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateX()', ' x / -70 ' ],
    ROT_AFTER_HALF : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()', '  0.5 < ( x / 270 )' ],
    condition : '( ROT_AFTER_HALF )&&( TX < 0.5 )',
    expression : ` TX < ${AFTER_0}  ? [0,270] : [270,270]`,// isBefore
    out : [ 'user_interaction_A', 'trsf.transform_limit_args.rotate_limits' ],
},
/*
{
    mode: 'expression',
    TX : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateX()', ' x / -70 ' ],
    ROT_AFTER_HALF : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()', ' x / 270 ' ],
    condition : '( ROT_AFTER_HALF )&&( 0.5 < TX )',
    expression : ` TX < ${BEFORE_1}   ? [270,270] : [270,359]`,// isBefore
    out : [ 'user_interaction_A', 'trsf.transform_limit_args.rotate_limits' ],
},
*/

{
    mode: 'expression',
    TX : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateX()', ' x / -70 ' ],
    ROT_AFTER_HALF : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()', ' x / 270 ' ],
    IS_SELECTED : [ 'user_interaction_A', 'interaction.isActive()' ],
    L_USER_GRAB : [ 'user_interaction_A', 'interaction.get_user_Grab_collide_offset().mag()' ],
    condition : '( ROT_AFTER_HALF )&&( 0.9 < TX )&&( IS_SELECTED )&&( 120 < L_USER_GRAB )',
    expression : ` true `,// isBefore
    out : [ 'user_interaction_A', 'END_ANIM' ],
},



// TRANSLATE X LIMITS
{
    mode: 'expression',
    ROT : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()', ' x / 270 '  ],
    condition : ' ROT <= 1.0',
    expression : ` ROT < ${BEFORE_1} ? [0,0] : [-70,0]`,// isBefore
    out : [ 'user_interaction_A', 'trsf.transform_limit_args.translate_limits[0]' ],
},
{
    mode: 'expression',
    ROT : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()', ' x / 270 '  ],
    condition : ' 1.0 < ROT ',
    expression : ` ROT < ${BEFORE_1} ? [-70,0] : [-70,-70]`,// isBefore
    out : [ 'user_interaction_A', 'trsf.transform_limit_args.translate_limits[0]' ],
},

// TRANSLATE Y LIMITS
{
    mode: 'expression',
    ROT : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()', ' x / 270 ' ],
    condition : 'ROT < 0.5',
    expression : `ROT < ${AFTER_0} ? [-70,0] : [-70,-70]`,// isBefore
    out : [ 'user_interaction_A', 'trsf.transform_limit_args.translate_limits[1]' ],
},

/*
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateX()' ],
    B : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()' ],
    condition : '0.5 < ( B / 270 )',
    expression : ` A < -60 + ${RB} ? [-170,0] : [-70,-70]`,
    out : [ 'user_interaction_A', 'trsf.transform_limit_args.translate_limits[1]' ],
},
*/



//__________________________________user_interaction_B - TRANSFORM LIMIT - ROTATE


{
    mode: 'expression',
    TX : [ 'user_interaction_B', 'trsf.get_local_modif().getTranslateX()', '( x / -70 )' ],
    ROT_BEFORE_HALF : [ 'user_interaction_B', 'trsf.get_local_modif().getRotation()', '( x / 180 ) < 0.5' ],
    condition : 'ROT_BEFORE_HALF',
    expression : ` TX < ${BEFORE_1} ? [0,0] : [0,180] `,
    out : [ 'user_interaction_B', 'trsf.transform_limit_args.rotate_limits' ],
},
{
    mode: 'expression',
    ROT : [ 'user_interaction_B', 'trsf.get_local_modif().getRotation()', '( x / 180 )' ],
    ROT_BEFORE_HALF : [ 'user_interaction_B', 'trsf.get_local_modif().getRotation()', '( x / 180 ) < 0.5' ],
    condition : 'ROT_BEFORE_HALF',
    expression : ` ROT < ${AFTER_0} ? [-70,0] : [-70,-70]`,
    out : [ 'user_interaction_B', 'trsf.transform_limit_args.translate_limits[0]' ],
},
{
    mode: 'expression',
    ROT : [ 'user_interaction_B', 'trsf.get_local_modif().getRotation()', '( x / 180 )' ],
    ROT_AFTER_HALF : [ 'user_interaction_B', 'trsf.get_local_modif().getRotation()', '0.5 < ( x / 180 )' ],
    condition : 'ROT_AFTER_HALF',
    expression : `${BEFORE_1} < ROT ? [-140,-70] : [-70,-70]`,
    out : [ 'user_interaction_B', 'trsf.transform_limit_args.translate_limits[0]' ],
},


//__________________________________user_interaction_C - TRANSFORM LIMIT - ROTATE


{
    mode: 'expression',
    TY : [ 'user_interaction_C', 'trsf.get_local_modif().getTranslateY()', '( x / 70 )' ],
    ROT_BEFORE_HALF : [ 'user_interaction_C', 'trsf.get_local_modif().getRotation()', '( x / 90 ) < 0.5' ],
    condition : 'ROT_BEFORE_HALF',
    expression : ` TY  < ${BEFORE_1} ? [0,0] : [0,90] `,
    out : [ 'user_interaction_C', 'trsf.transform_limit_args.rotate_limits' ],
},
{
    mode: 'expression',
    ROT : [ 'user_interaction_C', 'trsf.get_local_modif().getRotation()', '( x / 90 )' ],
    expression : `ROT < ${AFTER_0} ? [0,70] : [70,70]`,
    out : [ 'user_interaction_C', 'trsf.transform_limit_args.translate_limits[1]' ],
},
{
    mode: 'expression',
    ROT : [ 'user_interaction_C', 'trsf.get_local_modif().getRotation()', '( x / 90 )' ],
    expression : `${BEFORE_1} < ROT ? [-70,0] : [0,0]`,
    out : [ 'user_interaction_C', 'trsf.transform_limit_args.translate_limits[0]' ],
},



//__________________________________user_interaction_B - TRANSFORM LIMIT - ROTATE

{
    mode: 'expression',
    ROT : [ 'user_interaction_B', 'trsf.get_local_modif().getRotation()', '( x / 180 )' ],
    expression : `(${AFTER_0} < ROT )&&( ROT < ${BEFORE_1} ) ? [70,70] : [0,70]`,
    out : [ 'user_interaction_D', 'trsf.transform_limit_args.translate_limits[0]' ],
},








/////////////////////////////////////////////////////////////////
/////////////////////////////////// INTERACTIONS - INSTANCES
/////////////////////////////////////////////////////////////////


//__________________________________user_interaction_A - INSTANCE
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateY()' ],
    B : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateX()' ],
    USED : [ 'user_interaction_A', 'interaction.isLastActive' ],
    condition :  'USED',
    expression : 'A + 70 + B',
    out : [ 'user_interaction_B', 'trsf.setTranslateX()' ],
}, 
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateY()' ],
    B : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateX()' ],
    USED : [ 'user_interaction_A', 'interaction.isLastActive' ],
    condition :  'USED',
    expression : 'A * -1 - 70 + B',
    out : [ 'user_interaction_D', 'trsf.setTranslateX()' ],
}, 
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateY()' ],
    USED : [ 'user_interaction_A', 'interaction.isLastActive' ],
    condition :  'USED',
    expression : 'A * -1 - 70',
    out : [ 'user_interaction_C', 'trsf.setTranslateY()' ],
}, 
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateX()' ],
    USED : [ 'user_interaction_A', 'interaction.isLastActive' ],
    condition :  'USED',
    expression : 'A',
    out : [ 'user_interaction_C', 'trsf.setTranslateX()' ],
}, 
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()' ],
    USED : [ 'user_interaction_A', 'interaction.isLastActive' ],
    condition :  'USED',
    expression : 'A / 270 * 180',
    out : [ 'user_interaction_B', 'trsf.setRotationDeg()' ],
}, 
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()' ],
    USED : [ 'user_interaction_A', 'interaction.isLastActive' ],
    condition :  'USED',
    expression : 'A / 270 * 90',
    out : [ 'user_interaction_C', 'trsf.setRotationDeg()' ],
}, 
//__________________________________user_interaction_B - INSTANCE

{
    mode: 'expression',
    A : [ 'user_interaction_B', 'trsf.get_local_modif().getTranslateX()' ],
    B : [ 'user_interaction_B', 'trsf.get_local_modif().getRotation()' ],
    USED : [ 'user_interaction_B', 'interaction.isLastActive' ],
    condition :  '( USED )&&( B / 180 < 0.5 )',
    expression : 'A + 70',
    out : [ 'user_interaction_A', 'trsf.setTranslateY()' ],
}, 
{
    mode: 'expression',
    A : [ 'user_interaction_B', 'trsf.get_local_modif().getTranslateX()' ],
    B : [ 'user_interaction_B', 'trsf.get_local_modif().getRotation()' ],
    USED : [ 'user_interaction_B', 'interaction.isLastActive' ],
    condition :  '( USED )&&( B / 180 < 0.5 )',
    expression : 'A * -1 - 70',
    out : [ 'user_interaction_C', 'trsf.setTranslateY()' ],
},  
{
    mode: 'expression',
    A : [ 'user_interaction_B', 'trsf.get_local_modif().getTranslateX()' ],
    B : [ 'user_interaction_B', 'trsf.get_local_modif().getRotation()' ],
    USED : [ 'user_interaction_B', 'interaction.isLastActive' ],
    condition :  '( USED )&&( 0.5 < B / 180 )',
    expression : 'A + 70' ,
    out : [ 'user_interaction_A', 'trsf.setTranslateX()' ],
}, 
{
    mode: 'expression',
    A : [ 'user_interaction_B', 'trsf.get_local_modif().getTranslateX()' ],
    B : [ 'user_interaction_B', 'trsf.get_local_modif().getRotation()' ],
    USED : [ 'user_interaction_B', 'interaction.isLastActive' ],
    condition :  '( USED )&&( 0.5 < B / 180 )',
    expression : 'A + 70',
    out : [ 'user_interaction_C', 'trsf.setTranslateX()' ],
},  
{
    mode: 'expression',
    A : [ 'user_interaction_B', 'trsf.get_local_modif().getTranslateX()' ],
    B : [ 'user_interaction_B', 'trsf.get_local_modif().getRotation()' ],
    USED : [ 'user_interaction_B', 'interaction.isLastActive' ],
    condition :  '( USED )&&( 0.5 < B / 180 )',
    expression : 'A + 70',
    out : [ 'user_interaction_D', 'trsf.setTranslateX()' ],
}, 
{
    mode: 'expression',
    A : [ 'user_interaction_B', 'trsf.get_local_modif().getTranslateX()' ],
    B : [ 'user_interaction_B', 'trsf.get_local_modif().getRotation()' ],
    USED : [ 'user_interaction_B', 'interaction.isLastActive' ],
    condition :  '( USED )&&( B / 180 < 0.5)',
    expression : 'A * -1 - 70',
    out : [ 'user_interaction_D', 'trsf.setTranslateX()' ],
}, 
{
    mode: 'expression',
    A : [ 'user_interaction_B', 'trsf.get_local_modif().getRotation()' ],
    USED : [ 'user_interaction_B', 'interaction.isLastActive' ],
    condition :  'USED',
    expression : 'A / 180 * 270',
    out : [ 'user_interaction_A', 'trsf.setRotationDeg()' ],
}, 
{
    mode: 'expression',
    A : [ 'user_interaction_B', 'trsf.get_local_modif().getRotation()' ],
    USED : [ 'user_interaction_B', 'interaction.isLastActive' ],
    condition :  'USED',
    expression : 'A / 180 * 90',
    out : [ 'user_interaction_C', 'trsf.setRotationDeg()' ],
}, 

//__________________________________user_interaction_C - INSTANCE
{
    mode: 'expression',
    A : [ 'user_interaction_C', 'trsf.get_local_modif().getTranslateY()' ],
    B : [ 'user_interaction_C', 'trsf.get_local_modif().getTranslateX()' ],
    USED : [ 'user_interaction_C', 'interaction.isLastActive' ],
    condition :  'USED',
    expression : 'A *-1 + 70 + B',
    out : [ 'user_interaction_B', 'trsf.setTranslateX()' ],
}, 
{
    mode: 'expression',
    A : [ 'user_interaction_C', 'trsf.get_local_modif().getTranslateY()' ],
    B : [ 'user_interaction_C', 'trsf.get_local_modif().getTranslateX()' ],
    USED : [ 'user_interaction_C', 'interaction.isLastActive' ],
    condition :  'USED',
    expression : 'A - 70 + B',
    out : [ 'user_interaction_D', 'trsf.setTranslateX()' ],
}, 
{
    mode: 'expression',
    A : [ 'user_interaction_C', 'trsf.get_local_modif().getTranslateY()' ],
    USED : [ 'user_interaction_C', 'interaction.isLastActive' ],
    condition :  'USED',
    expression : 'A * -1 + 70',
    out : [ 'user_interaction_A', 'trsf.setTranslateY()' ],
}, 
{
    mode: 'expression',
    A : [ 'user_interaction_C', 'trsf.get_local_modif().getTranslateX()' ],
    USED : [ 'user_interaction_C', 'interaction.isLastActive' ],
    condition :  'USED',
    expression : 'A',
    out : [ 'user_interaction_A', 'trsf.setTranslateX()' ],
}, 
{
    mode: 'expression',
    A : [ 'user_interaction_C', 'trsf.get_local_modif().getRotation()' ],
    USED : [ 'user_interaction_C', 'interaction.isLastActive' ],
    condition :  'USED',
    expression : 'A / 90 * 180',
    out : [ 'user_interaction_B', 'trsf.setRotationDeg()' ],
}, 
{
    mode: 'expression',
    A : [ 'user_interaction_C', 'trsf.get_local_modif().getRotation()' ],
    USED : [ 'user_interaction_C', 'interaction.isLastActive' ],
    condition :  'USED',
    expression : 'A / 90 * 270',
    out : [ 'user_interaction_A', 'trsf.setRotationDeg()' ],
}, 

//__________________________________user_interaction_D - INSTANCE

{
    mode: 'expression',
    A : [ 'user_interaction_D', 'trsf.get_local_modif().getTranslateX()' ],
    USED : [ 'user_interaction_D', 'interaction.isLastActive' ],
    condition :  'USED',
    expression : 'A * -1 + 70',
    out : [ 'user_interaction_A', 'trsf.setTranslateY()' ],
}, 
{
    mode: 'expression',
    A : [ 'user_interaction_D', 'trsf.get_local_modif().getTranslateX()' ],
    USED : [ 'user_interaction_D', 'interaction.isLastActive' ],
    condition :  'USED',
    expression : 'A * -1 + 70',
    out : [ 'user_interaction_C', 'trsf.setTranslateY()' ],
},  
{
    mode: 'expression',
    A : [ 'user_interaction_D', 'trsf.get_local_modif().getTranslateX()' ],
    USED : [ 'user_interaction_D', 'interaction.isLastActive' ],
    condition :  'USED',
    expression : 'A * -1 + 70',
    out : [ 'user_interaction_B', 'trsf.setTranslateX()' ],
}, 







/////////////////////////////////////////////////////////////////
/////////////////////////////////// INTERACTION_A - TO RIG
/////////////////////////////////////////////////////////////////




// OTHER RECTANGLES TRANSLATE
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateY()' ],
    B : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateX()' ],
    USED : [ 'user_interaction_A', 'interaction.isLastActive' ],
    ////condition :  'USED',
    expression : 'A * -1 + B',
    out : [ 'rectangle_translate_down', 'trsf.set_local_modif_translateY()' ],
}, 		
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateY()' ],
    B : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateX()' ],
    USED : [ 'user_interaction_A', 'interaction.isLastActive' ],
    //condition :  'USED',
    expression : 'A * -1 + B',
    out : [ 'rectangle_translate_left', 'trsf.set_local_modif_translateY()' ],
}, 		
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateY()' ],
    B : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateX()' ],
    USED : [ 'user_interaction_A', 'interaction.isLastActive' ],
    //condition :  'USED',
    expression : 'A * -1 + B',
    out : [ 'rectangle_translate_top', 'trsf.set_local_modif_translateY()' ],
}, 
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateY()' ],
    B : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateX()' ],
    USED : [ 'user_interaction_A', 'interaction.isLastActive' ],
    //condition :  'USED',
    expression : ' A * -1 + B',
    out : [ 'rectangle_translate_right', 'trsf.set_local_modif_translateY()' ],
},




// OTHER RECTANGLES ROTATE
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local().getRotation()' ],
    USED : [ 'user_interaction_A', 'interaction.isLastActive' ],
    //condition :  'USED',
    expression : ' A ',
    out : [ 'rectangle_rotate_down', 'trsf.set_local_rotationDeg()' ],
},
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local().getRotation()' ],
    USED : [ 'user_interaction_A', 'interaction.isLastActive' ],
    //condition :  'USED',
    expression : ' Math.min( A / 270 , 1 ) * 180 + Math.max( A - 270, 0 ) ',
    out : [ 'rectangle_rotate_left', 'trsf.set_local_rotationDeg()' ],
},
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local().getRotation()' ],
    USED : [ 'user_interaction_A', 'interaction.isLastActive' ],
    //condition :  'USED',
    expression : ' Math.min( A / 270 , 1 ) * 90 + Math.max( A - 270, 0 ) ',
    out : [ 'rectangle_rotate_top', 'trsf.set_local_rotationDeg()' ],
}, 
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local().getRotation()' ],
    USED : [ 'user_interaction_A', 'interaction.isLastActive' ],
    //condition :  'USED',
    expression : ' Math.max( A - 270, 0 ) ',
    out : [ 'rectangle_rotate_right', 'trsf.set_local_rotationDeg()' ],
}, 



// OTHER TRAPS TRANSLATE
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateY()' ],
    ROT : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()', 'Math.min( x / 270 , 1 )' ],
    expression : ' ROT * -25 + ( A / -70 ) * 10 * ( 1 - ROT ) ',
    out : [ 'trap_downRight', 'trsf.set_local_translateY()' ],
},  
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateY()' ],
    ROT : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()', 'Math.min( x / 270 , 1 )'  ],
    expression : ' ROT * -25 + ( A / -70 ) * 10 * ( 1 - ROT ) ',
    out : [ 'trap_downLeft', 'trsf.set_local_translateY()' ],
},
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateY()' ],
    ROT : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()', 'Math.min( x / 270 , 1 )'  ],
    expression : ' ROT * -25 + ( A / -70 ) * 10 * ( 1 - ROT ) ',
    out : [ 'trap_topLeft', 'trsf.set_local_translateY()' ],
},
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateY()' ],
    ROT : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()', 'Math.min( x / 270 , 1 )'  ],
    expression : ' ROT * -25 + ( A / -70 ) * 10 * ( 1 - ROT ) ',
    out : [ 'trap_topRight', 'trsf.set_local_translateY()' ],
},   


// OTHER TRAPS ROTATE
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateX()' ],
    B : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()' ],
    USED : [ 'user_interaction_A', 'interaction.isLastActive' ],
    //condition :  'USED',
    expression : ' ( A / -70 ) * 45 * Math.min( B / 270 , 1 ) ',
    out : [ 'trap_topRight', 'trsf.set_local_modif_rotationDeg()' ],
},
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateX()' ],
    B : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()' ],
    USED : [ 'user_interaction_A', 'interaction.isLastActive' ],
    //condition :  'USED',
    expression : ' ( A / -70 ) * 45 * Math.min( B / 270 , 1 )',
    out : [ 'trap_topLeft', 'trsf.set_local_modif_rotationDeg()' ],
},
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateX()' ],
    B : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()' ],
    USED : [ 'user_interaction_A', 'interaction.isLastActive' ],
    //condition :  'USED',
    expression : ' ( A / -70 ) * 45 * Math.min( B / 270 , 1 )',
    out : [ 'trap_downRight', 'trsf.set_local_modif_rotationDeg()' ],
},
{
    mode: 'expression',
    A : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateX()' ],
    B : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()' ],
    USED : [ 'user_interaction_A', 'interaction.isLastActive' ],
    //condition :  'USED',
    expression : ' ( A / -70 ) * 45 * Math.min( B / 270 , 1)',
    out : [ 'trap_downLeft', 'trsf.set_local_modif_rotationDeg()' ],
},


// OTHERS




// STOP DYN ROTATION

// TRAPS ROTATE
{
    mode: 'expression',
    ROT : [ 'user_interaction_A', 'trsf.get_local_modif().getRotation()' ],
    condition :  '(( 1 < ROT )&&( ROT < 269 ))||(( 271 < ROT )&&( ROT < 359 ))',
    expression : ' ROT ',
    out : [ 'traps', 'trsf.set_local_modif_rotationDeg()' ],
}, 


{
    mode: 'expression',
    TY_START : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateY()', '( x / -70 ) < 0.7' ],
    USER : [ 'user_interaction_A', 'interaction.isLastActive' ],
    condition : '( USER !== null )&&( TY_START )',
    expression : '0',
    out : [ 'traps', 'trsf.set_local_modif_rotationDeg()' ],
},  

{
    mode: 'expression',
    TY_END : [ 'user_interaction_A', 'trsf.get_local_modif().getTranslateX()', ' 0.3 < ( x / -70 ) ' ],
    ROT : [ 'user_interaction_A', 'trsf.get_local().getRotation()' ],
    USER : [ 'user_interaction_A', 'interaction.isLastActive' ],
    condition : '( USER !== null )&&( TY_END )&&(  269 < ROT )',
    expression : 'ROT',
    out : [ 'traps', 'trsf.set_local_modif_rotationDeg()' ],
},  



]	





/////////////////////////////////////////////////
///////////////////////////// ENTRENCE ANIMATION
/////////////////////////////////////////////////


scene_info.eventActions.push( 
    {
        event : {
            start : {
                in_args : [  ],
                fn : (obj) => {
                    return true;
                }
            },
            end : null,
            max_duration : 1,
        },
        action : {
            
            start : {
                in_args : [ 'root','traps' ],
                fn : (obj,traps) => {

                    // disable constraints and dyn
                    for( let cns of obj.Game_engine.Constraints.data )
                        cns.enable = false
                    traps.dyn_settings.enable = false
                    
                    
                    obj.Game_engine.Animation.start( 
                        `transform_anim`,
                        "windmill_entrance", 
                        { volume : 1, 
                          fade_in_seconds : 20, 
                          loop : true, 
                          end_fn : ()=>{ 

                                // enable constraints and dyn
                                for( let cns of obj.Game_engine.Constraints.data )
                                    cns.enable = true 
                                traps.dyn_settings.enable = true
                            

                            } 
                        } 
                    ); 
                },
                duration : 1,
            },
            end : {}
        },

    },
   
 )






///////////////////////////////////////////////////////
///////////////////////////// MIDDLE BUTTON ANIMATION
///////////////////////////////////////////////////////


scene_info.eventActions.push( 
    {
        event : {
            start : {
                in_args : [ 'round_center' ],
                fn : (obj) => {
                    return obj.Event.data['user']['touchDown'].status;
                }
            },
            end : null,
            max_duration : 1,
        },
        action : {
            
            start : {
                in_args : [ 'root', 'traps' ],
                fn : (obj,traps) => {
                    /*
                    // disable constraints and dyn
                    for( let cns of obj.Game_engine.Constraints.data )
                        cns.enable = false
                    traps.dyn_settings.enable = false
                    */
                    
                    
                    obj.Game_engine.Animation.start( 
                        `transform_anim`,
                        "windmill_glow", 
                        { volume : 1, 
                          fade_in_seconds : 20, 
                          loop : true, 
                          end_fn : ()=>{ 
                                /*
                                // enable constraints and dyn
                                for( let cns of obj.Game_engine.Constraints.data )
                                    cns.enable = true 
                                traps.dyn_settings.enable = true
                                */

                            } 
                        } 
                    ); 
                },
                duration : 1,
            },
            end : {}
        },

    },
   
 )




///////////////////////////////////////////////////////
///////////////////////////// MIDDLE BUTTON ANIMATION
///////////////////////////////////////////////////////


scene_info.eventActions.push( 
    {
        event : {
            start : {
                in_args : [ 'user_interaction_A' ],
                fn : (obj) => {
                    return obj.END_ANIM;
                }
            },
            end : null,
            max_duration : 1,
        },
        action : {
            
            start : {
                in_args : [ 'root', 'traps', 'user_interaction_A'  ],
                fn : (obj,traps,user_interaction_A) => {
                    
                    // disable constraints and dyn
                    for( let cns of obj.Game_engine.Constraints.data )
                        cns.enable = false
                    traps.dyn_settings.enable = false
                    
                    
                    
                    obj.Game_engine.Animation.start( 
                        `explode_anim`,
                        "windmill_explode", 
                        { volume : 1, 
                          fade_in_seconds : 20, 
                          loop : true, 
                          end_fn : ()=>{ 
                                


                                obj.Game_engine.Animation.start( 
                                    `transform_anim`,
                                    "windmill_entrance", 
                                    { volume : 1, 
                                    fade_in_seconds : 20, 
                                    loop : true, 
                                    end_fn : ()=>{ 
            
                                            // enable constraints and dyn
                                            for( let cns of obj.Game_engine.Constraints.data )
                                                cns.enable = true 
                                            traps.dyn_settings.enable = true
                                        
                                            user_interaction_A.END_ANIM = false

                                            user_interaction_A.trsf.set_local( new Matrix2d([0, 70, 0, 1, 1]) )
            
                                        } 
                                    } 
                                ); 



                            } 
                        } 
                    ); 
                },
                duration : 1,
            },
            end : {}
        },

    },
   
 )

 