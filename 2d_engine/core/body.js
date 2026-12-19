
import { 
isPointInside_rectangle,
isPointInside_circle,
isPointInside_triangle,
COLORS_TO_RGB,
getRGB,
} from '../utils/draw.js';
import { history_fill } from '../utils/utils.js';
import Matrix2d from '../utils/matrix2d.js';
import { body_effect } from './effect.js';
import Vector2d from '../utils/vector2d.js';
import { Logger } from './logger.js';
import { build_expression_function, execute_expression_function } from './constraint.js';

const logger = new Logger("body");




export class body
{
	
	isPointInsideFactory = {
		rectangle   : isPointInside_rectangle,
		circle    : isPointInside_circle,
		//circle_rot    : isPointInside_circle,
		triangle :  isPointInside_triangle,
		trapezoid : isPointInside_rectangle,
		star_classic    : isPointInside_circle,	
		star_ai    : isPointInside_circle,		
		star_realistic    : isPointInside_circle,		
		cross: isPointInside_rectangle,
		text: isPointInside_rectangle,
	}


	HIGHLIGHT_STROKE_COLOR = COLORS_TO_RGB["yellow"].slice()
	HIGHLIGHT_STROKE_WIDTH = 5
	
	constructor(
		in_options
	)
	{
		logger.info("constructor",in_options.name)

		const defaultOptions = {
			name : '',
			parent : null,
			m: null,
			m_local : null,
			visibility : true,
			shapes_visibility : true,
			shapes : [],
			//shapes : [
			//	{
			//		m : null,
			//		type : "rectangle",
			//		color : "white",
			//		color_brigthness:0.7,
			//		stroke_color:"black",
			//		stoke_width: 2,
			//		text : '',
			//		text_centered : false,
			//	}
			//],
			interaction_shapes :[
				{
					m :null,
					type : "rectangle",
					priority : 0,
				}
			],
			highlight_when_selected : true,

            interaction: null,
			event_effects: {},
			dyn_settings: {},
			do_border_collision:false,
			
			Game_engine: null,
			Time: null,
			debug : {},
			//eventActions : [],
			event_type : 'advance',
		}
		this.args = { ...defaultOptions, ...in_options };

		this.Game_engine = this.args.Game_engine
		this.Time = this.args.Time
		this.User = new User(this)


		this.name = this.args.name
		// POSITION AND MOVEMENT
		//let mShape = null
		//if( this.args.m instanceof Matrix2d)
		//	mShape = this.args.m
		//else
		//	mShape = new Matrix2d(this.args.m) // if not a matrix, convert it to one
		//
		//this.m = new Matrix2d(mShape)
		//this.m.normalize()

		//this.m_shape = mShape.getMult(this.m.getInverse()) // to keep track of the shape matrix without the position and rotation
		//
		//this.m_init = new Matrix2d(this.args.m)
		
		
		
		// FOR DYN
		//this.last_m = new Matrix2d(this.args.m) // to keep track of the last position
		//this.momentum = new Vector2d()
		//this.angular_momentum = 0

		// ASPECT
		/*
		this.shape_type = this.args.shape_type
		this.color = this.args.color
		if( this.args.color_brignthess != 1.0 )
		{
			let new_color = [ 
			Math.floor(COLORS_TO_RGB[this.color][0] * this.args.color_brignthess),
			Math.floor(COLORS_TO_RGB[this.color][1] * this.args.color_brignthess),
				Math.floor(COLORS_TO_RGB[this.color][2] * this.args.color_brignthess)]
			this.color = 'rgb('+new_color[0]+','+new_color[1]+','+new_color[2]+')'
		}

		this.stroke_color = this.args.stroke_color
		this.stroke_width = this.args.stroke_width
		this.text = this.args.text
		this.shape_visibility = this.args.shape_visibility
		*/

		this.shapes_dynamic_data = []
		for( let shape_info of this.args.shapes )
		{
			let shape_color = args_get_color( shape_info.color )	
			let stroke_color = args_get_color( shape_info.stroke_color )
				
				
			this.shapes_dynamic_data.push(
				{
					color : shape_color,
					stroke_color : stroke_color,
					stroke_width : shape_info.stroke_width,
				}
			)
		}

		// OTHER
        this.interaction = this.args.interaction
		


		this.visibility = this.args.visibility
		this.shapes_visibility = this.args.shapes_visibility
		this.highlight_when_selected = this.args.highlight_when_selected
		// TRANSFORM

		let transform_settings_default = {
			parent_limit_space : false,
			translate_limits: null,
			rotate_limits: null,
		}
		this.transform_settings = {...transform_settings_default, ...in_options.transform_settings}

		let parent_obj = null
		if( this.args.parent != null )
			parent_obj = this.Game_engine.Objs[this.args.parent]
		this.trsf = new Transform(  this.args.m, 
									this.args.m_local,
									this.args.shapes,
									this.args.interaction_shapes,
									parent_obj,
									this,
									this.transform_settings,
									this.name )

		// INTERACTION
		let interaction_settings_default = {
			'enable':false,
			'type':['move','button','switch'][0],
			'coef':1.0,
			'rotate_resolution_priority':1.0,
			'do_translation':true,
			'radius_threshold':0,
			'scale_selection_shape' : 1.0,
			'priority':0,
		}

		let _interaction_settings = {...interaction_settings_default, ...in_options.interaction_settings}

		
		this.interaction = new Interaction( 
			this, 
			this.Game_engine, 
			_interaction_settings )

		// DYN
		let dyn_settings_default = {
			'enable':false,
			'enable_gravity':false,
			'mass':1,
			'friction_translate':0.01,
			'friction_rotate':0.01,
			'speed_limit_translate': 30,
			'speed_limit_rotate':0.3,
			'custom_forces':[],
		}
		this.dyn_settings = { ...dyn_settings_default, ...in_options.dyn_settings };

		// AXE_CNS
		/*
		let axe_cns_settings_default = {
			'enable':false,
			'm_driver':new Matrix2d(),
			'v_axe':new Vector2d(1,0),
			'enable_limits':false,
			'limit_min':null,
			'limit_max':null,
			'rotation_constraint_coef':0.0,
			'rotation_constraint_axe':0,
			'dyn_bounce_coef':0,
		}
		this.axe_cns_settings = { ...axe_cns_settings_default, ...in_options.axe_cns_settings };
		*/
		this.border_collision_info = {
			do_border_collision : this.args.do_border_collision,		
			borders_center_points : [
				new Vector2d(0,280),
				new Vector2d(170,0),
				new Vector2d(0,-420),
				new Vector2d(-180,0)
			],
			borders_normals : [
				new Vector2d(0,-1),
				new Vector2d(-1,0),
				new Vector2d(0,1),
				new Vector2d(1,0)
			]	
		}
		

		
		

		/////////////////////////////////////////////////////////
		///////////////////////////////////////////////////////// EFFECTS
		/////////////////////////////////////////////////////////
		this.Event = new Event( this.Game_engine, this, this.args.event_type)
		
			
		
		
		
		// update effect duration with event ref
		this.event_effects = this.args.event_effects
		for( let event in this.event_effects)
		{
			if(this.event_effects[event] == null)
				continue
			
			for(let i=0; i < this.event_effects[event].effects.length; i++)
			{
				let effect_info = this.event_effects[event].effects[i]
				if( 'duration' in effect_info == false)
					continue

				let duration = effect_info.duration
				if(typeof duration === 'string' )
				{
					let event_target_name = duration
					//REPLACE
					this.event_effects[event].effects[i].duration = this.events[event_target_name]	
				}	
			}
		}

		

		/////////////////////////////////////////////////////////
		///////////////////////////////////////////////////////// OTHERS
		/////////////////////////////////////////////////////////

		// PARENT
		
		this.shape_type_interaction = this.args.shape_type_interaction
		if( this.shape_type_interaction == null )
			this.shape_type_interaction = this.shape_type
		
		
		this.debug = this.args.debug


	}


	
	update_event_effects()
	{
		

		/*
		// Check if any event is triggered and create the effect instance if needed	
		for( const eventAction of this.eventActions)
		{
			const event_name = eventAction.event;
			
			if( this.events[event_name].status == false ) 
				continue
			
			var action = eventAction.action
			if( action.mode == 'expression' )
			{

                let in_expr_txt = action.expression

                var in_args = {}    
                for( let attr in action )
                {
                    if( attr == 'expression' )
                        continue
                    if( attr == 'mode' )
                        continue
                    if( attr == 'out' )
                        continue
                    in_args[attr] = action[attr]
                }

                let out_attr = null
                if( action.out instanceof Array )
                    out_attr = action.out[1]
                
			

				let out_info = build_expression_function( in_expr_txt , in_args, out_attr)
				
				out_info.args_names
				out_info.function

                let objs = []
                for( let arg_name of out_info.args_names)
                {
					if( action[arg_name] == undefined )
                        continue
                    let obj_name = action[arg_name][0]
                    objs.push(this.Game_engine.Objs[obj_name])
                }

				execute_expression_function( out_info.function, objs )
                
			}
		}
		*/


		for( const key in this.events)
		{
			
			let no_effects_linked = ( this.event_effects[key] == null )
			if( no_effects_linked )
				continue

			let isTriggered = (this.events[key].status == true)
			if( isTriggered == false ) 
				continue

			let effect_already_running = (0 < this.events[key].effect_insts.length )
			let isNotRepeatable = this.event_effects[key].isRepeatable == false
			let oneEffectAtTheTime = ((isNotRepeatable)&&(effect_already_running))
		
			if(oneEffectAtTheTime)
				continue

			
			let effect_inst = new body_effect(
				this,
				this.event_effects[key].effects,
				this.Time,)

			this.events[key].effect_insts.push( effect_inst	)
			this.Game_engine.body_effects.push( effect_inst )	
		
		}
					
	



		// clean
		for( const key in this.events)
		{
			let effect_insts = this.events[key].effect_insts
			if( effect_insts.length == 0 )
				continue

			let effect_inst_cleaned = []
			for( let i = 0; i < effect_insts.length; i++ )
			{
				if ( effect_insts[i].isFinished() == true )
				{
					effect_insts[i].clean()
				}
				else
				{
					effect_inst_cleaned.push(effect_insts[i])
				}		
			}
			this.events[key].effect_insts = effect_inst_cleaned
		}


		// Check if any event is triggered and create the effect instance if needed	
		for( const key in this.events)
		{
			
			let no_effects_linked = ( this.event_effects[key] == null )
			if( no_effects_linked )
				continue

			let isTriggered = (this.events[key].status == true)
			if( isTriggered == false ) 
				continue

			let effect_already_running = (0 < this.events[key].effect_insts.length )
			let isNotRepeatable = this.event_effects[key].isRepeatable == false
			let oneEffectAtTheTime = ((isNotRepeatable)&&(effect_already_running))
		
			if(oneEffectAtTheTime)
				continue

			
			let effect_inst = new body_effect(
				this,
				this.event_effects[key].effects,
				this.Time,)

			this.events[key].effect_insts.push( effect_inst	)
			this.Game_engine.body_effects.push( effect_inst )	
		
		
		}					

	}

	duplicate()
	{
		return null
		/*
		return new body(
			{	m : new Matrix2d(this.trsf.get_shapes()), 
				shape_type: this.shape_type,
				color: this.color, 
				interaction:this.interaction,
				Game_engine:this.Game_engine,
				Time:this.Time,}
			)
				*/
	}

	isMoving()
	{

		let vDelta = this.m.get_row(2).getSub(this.last_m.get_row(2))
		return vDelta.mag() > 0.0001
	}


	update()
	{
        if( this.Time.one_update_debug_time_passed )
            logger.info("update");

		if( this.visibility === false )
			return false

		this.User.update()

		
		this.Event.update()
		//this.update_event_effects()
		
		this.trsf.update(
			this.transform_settings,
			this.interaction,
			this.dyn_settings,
			this.border_collision_info
		)
	
		//let axe_cns_info = { vCollisionLimit : null}
		//if(this.axe_cns_settings.enable)
		//	axe_cns_info = this.update_matrix_axe_cns()
		
		
		
		let is_selected = this.isSelected()
		if( this.highlight_when_selected )
		{
			for( let i = 0; i < this.args.shapes.length; i++ )
			{
				if(is_selected)
				{
					this.shapes_dynamic_data[i].stroke_color = this.HIGHLIGHT_STROKE_COLOR
					this.shapes_dynamic_data[i].stroke_width = this.HIGHLIGHT_STROKE_WIDTH	
				}
				else
				{
					this.shapes_dynamic_data[i].stroke_color = args_get_color( this.args.shapes[i].stroke_color )
					this.shapes_dynamic_data[i].stroke_width = this.args.shapes[i].stroke_width	
				}
				
			}
					
		}
			
			
	

	}

	store_dynamic_data()
	{
		this.trsf.update_dynamic_data('init')
	}

	isSelected()
	{
		return this.interaction.isActive()
	}



	get_render_infos_matrix_debug()
	{
		let SIZE = 10
		let THICKNESS = 2
		let STROKE_THICKENESS = 1

		let m = this.trsf.get()
		let vX = m.get_row(0).getMult(SIZE)
		let vY = m.get_row(1).getMult(SIZE)
		let p = m.get_row(2)

		let mAxeX = new Matrix2d(m)
		mAxeX.setRow(2,p.getAdd(vX))
		mAxeX.setScale(SIZE,THICKNESS)

		let mAxeY = new Matrix2d(m)
		mAxeY.setRow(2,p.getAdd(vY))
		mAxeY.setScale(THICKNESS,SIZE)

		return [ {
			shape_type : 'circle',      
			m : m, 
			color : COLORS_TO_RGB['black'].slice(),
			stroke_color : COLORS_TO_RGB['black'].slice(), 
			stroke_width : STROKE_THICKENESS,        
		},
		{
			shape_type : 'rectangle',      
			m : mAxeX, 
			color : COLORS_TO_RGB['red'].slice(),
			stroke_color : COLORS_TO_RGB['black'].slice(), 
			stroke_width : STROKE_THICKENESS,        
		},
		{
			shape_type : 'rectangle',      
			m : mAxeY, 
			color : COLORS_TO_RGB['green'].slice(),
			stroke_color : COLORS_TO_RGB['black'].slice(), 
			stroke_width : STROKE_THICKENESS,        
		},	
	]		
	}	

	get_render_infos()
	{
		let shapes_matrices = this.trsf.get_shapes()

		var draw_info = []
		for( let i = 0; i < shapes_matrices.length; i++ )
		{
			
			let points = this.args.shapes[i].points
			if( typeof points === 'object' )
			{
				let data_type = Object.keys(points)[0]
				if( data_type == 'baked_animation' )
				{
					let anim_name = points['baked_animation'][0]
					let body_name = points['baked_animation'][1]
					let anim_attr = points['baked_animation'][2]
					
					let anim = this.Game_engine.Animation.anim_to_baked[anim_name]
					
					let values = []
					for( let j = 0; j < anim['values'][body_name].length; j++ )
						values.push( new Vector2d( j, anim['values'][body_name][j][anim_attr] ) )

					this.args.shapes[i].points = values
				}	
				if( data_type == 'animation_keys' )
				{
					let anim_name = points['animation_keys'][0]
					let body_name = points['animation_keys'][1]
					let anim_attr = points['animation_keys'][2]
					
					let anim = this.Game_engine.Animation.anim_to_keys[anim_name]
					
					let values = []
					for( let j = 0; j < anim[body_name][anim_attr].length; j++ )
						values.push( new Vector2d( anim[body_name][anim_attr][j].t, anim[body_name][anim_attr][j].v ) )

					this.args.shapes[i].points = values
				}			
			}

			draw_info.push(
				{
					name : this.name,
					shape_type : this.args.shapes[i].type,      
					m : shapes_matrices[i], 
					text: this.args.shapes[i].text,
					text_centered : this.args.shapes[i].text_centered,
					text_rotation : this.args.shapes[i].text_rotation,
					color : this.shapes_dynamic_data[i].color,
					stroke_color : this.shapes_dynamic_data[i].stroke_color, 
					stroke_width : this.shapes_dynamic_data[i].stroke_width,   	
					points: this.args.shapes[i].points,
				}
			)
		}
		
		

		return draw_info
	}

	get_render_infos_interaction_debug()
	{
		if( this.interaction.vCenter_to_userFirstGrab_mLocal == null )
			return []

		let pUser = this.Game_engine.User.Coords.p
		let m = this.trsf.get()
		let pCenter = m.get_row(2)

		let vCenter_to_userFirstGrab_mLocal = this.interaction.vCenter_to_userFirstGrab_mLocal
		let vCenter_to_userFirstGrab = vCenter_to_userFirstGrab_mLocal.getMult(m, true )
		let pUserFirstGrab = pCenter.getAdd( vCenter_to_userFirstGrab )

		let render_infos = []
		render_infos.push({
			shape_type : 'circle',  
			m : new Matrix2d().setTranslation(pUserFirstGrab).setScale(5), 
			color : COLORS_TO_RGB['yellow'].slice(),
			stroke_color : COLORS_TO_RGB['black'].slice(), 
			strokes_width : 5,            
		} )
		
		render_infos.push({
			shape_type : 'circle',  
			m : new Matrix2d().setTranslation(pCenter).setScale(5), 
			color : COLORS_TO_RGB['yellow'].slice(),
			stroke_color : COLORS_TO_RGB['black'].slice(), 
			strokes_width : 5,            
		} )
		
		render_infos.push({
			shape_type : 'line',
			points : [pUserFirstGrab, pCenter] , 
			stroke_color : COLORS_TO_RGB['yellow'].slice(), 
			lineWidth : 2 })

		render_infos.push({
			shape_type : 'line',
			points : [pUserFirstGrab, pUser] , 
			stroke_color : COLORS_TO_RGB['red'].slice(), 
			lineWidth : 2 })
		
		return render_infos
	}


	get_render_infos_interaction_shape_debug()
	{
		var color = COLORS_TO_RGB['black'].slice()
		if( 0 < this.args.shapes.length )
			color = this.shapes_dynamic_data[0].color

		let draw_info = []
		if( this.debug.shape_interaction_visibility )
		{
			var shapes_matrices = this.trsf.get_interaction_shapes()
			for( let i = 0; i < shapes_matrices.length; i++ )
			{
				draw_info.push(
					{
						shape_type : this.args.interaction_shapes[i].type,      
						m : shapes_matrices[i], 
						color : null,
						stroke_color : color, 
						stroke_width : 1,   	
					}
				)
			}
		}

		return draw_info
	}	
	

}

/*

class Effect
{
	constructor( args )
	{
		for( let event in args)
		{
			
			for(let i=0; i < args[event].effects.length; i++)
			{
				let effect_info = args[event].effects[i]
				if( 'duration' in effect_info == false)
					continue

				let duration = effect_info.duration
				if(typeof duration === 'string' )
				{
					let event_target_name = duration
					//REPLACE
					this[event].effects[i].duration = this.events[event_target_name]	
				}	
			}
		}
	}
}
*/

class Interaction
{
	constructor( body, Game_engine, interaction_settings )
	{
		this.body = body
		this.Game_engine = Game_engine

		this.settings = interaction_settings


		this.vCenter_to_userFirstGrab_mLocal = null
		this.vCenter_to_userFirstGrab_mLocal_start = null
		this.pUser = this.Game_engine.User.Coords.p
		this.isLastActive = false	
	}

	get_attach_point( use_start = false )
	{
		// BODY INFO
		let mBodyWorld = this.body.trsf.get()
		let pBodyWorld = this.body.trsf.get().get_row(2)

		// GET ATTACHMENT POINT
		let vCenter_to_userFirstGrab_mLocal = null
		if( use_start )
			this.body.interaction.vCenter_to_userFirstGrab_mLocal_start
		else
			this.body.interaction.vCenter_to_userFirstGrab_mLocal
		if( vCenter_to_userFirstGrab_mLocal === null )
			return 0
		let vCenter_to_userFirstGrab = vCenter_to_userFirstGrab_mLocal.getMult(mBodyWorld, true)
		let pAttach = vCenter_to_userFirstGrab.getAdd(pBodyWorld)
				
		return pAttach
	}

	get_pull_vector( pivot_mode = 'body_attach' ) // 'body_center' 'body_attach' 'body_shape_center'
	{
		let p = null
		if( pivot_mode === 'body_center' )
			p = this.body.trsf.get().get_row(2)
		else if( pivot_mode === 'body_attach' )
			p = this.get_attach_point()
		else if( pivot_mode === 'body_attach_start' )
			p = this.get_attach_point( true)		
		else if( pivot_mode === 'body_shape_center' )
			p = this.body.trsf.get_shapes()[0].get_row(2)
		else
			p = this.get_attach_point()

		return this.pUser.getSub( p )
	}

	
	get_user_Grab_collide_offset( ) // 'body_center' 'body_attach' 'body_shape_center'
	{
		let v_start = this.body.interaction.vCenter_to_userFirstGrab_mLocal_start
		let v = this.body.interaction.vCenter_to_userFirstGrab_mLocal

		return v.getSub( v_start )
	}

	isActive()
	{
		return this.vCenter_to_userFirstGrab_mLocal !== null
	}

	clean()
	{
		this.vCenter_to_userFirstGrab_mLocal = null
		this.vCenter_to_userFirstGrab_mLocal_start = null
	}

	set( pUser, pUserPressed )
	{			
		if( this.isPointInside(pUser) == false)
			return false

		if( this.vCenter_to_userFirstGrab_mLocal != null)
			return false

		
		
		// vOffset
		let m = this.body.trsf.get()
		let pCenter= m.get_row(2)
		let vCenter_to_pPressed = pUserPressed.getSub( pCenter )
		this.vCenter_to_userFirstGrab_mLocal = vCenter_to_pPressed.getMult(m.getInverse(), true)	
		this.vCenter_to_userFirstGrab_mLocal_start = new Vector2d(this.vCenter_to_userFirstGrab_mLocal)

		// Update isLastActive for all objects in the game engine
		for( let n in this.Game_engine.Objs )
			this.Game_engine.Objs[n].isLastActive = false
		this.isLastActive = true

		return true		
	}

	isPointInside(point)
	{
		
		var shapes_matrices = this.body.trsf.get_interaction_shapes()
		for( let i = 0; i < shapes_matrices.length; i++ )
		{
			let mShape = shapes_matrices[i]
			let s = this.settings.scale_selection_shape;
			mShape = mShape.scale(s,s);

			let shape_type = this.body.args.interaction_shapes[i].type

			let is_inside = this.body.isPointInsideFactory[shape_type](point, mShape);
			if( is_inside )
				return true
		}

		return false
	}

	update_user_Grab_orient( r_delta )
	{
		if( 0.01 < r_delta )
		{
			let _v = this.vCenter_to_userFirstGrab_mLocal
			_v.rotate(-r_delta)

			this.vCenter_to_userFirstGrab_mLocal = _v
		}
	}

	update_user_Grab_length( v_transform_delta_local )
	{
		if( 0.01 < v_transform_delta_local.mag() )
		{
			let _v = this.vCenter_to_userFirstGrab_mLocal
			let _l = _v.mag()
			_v.normalize() 

			let l_transform_delta_proj = v_transform_delta_local.dot(_v)
			
			_v.mult( Math.max(_l + l_transform_delta_proj,0.01))
			this.vCenter_to_userFirstGrab_mLocal = _v
		}	
	}
}

class User
{
	constructor( body = null)
	{
		
		this.body = body

		this.v = new Vector2d()
		this.l = 0
		this.l_last = 0
		this.speed = 0
	}

	update()
	{
		let p_user = this.body.Game_engine.User.Coords.p
		let p_obj = this.body.trsf.get().get_row(2)
		this.v = p_user.getSub(p_obj)

		this.l_last = this.l
		this.l = this.v.mag()

		this.speed = this.l - this.l_last
	}


}

class Transform
{
	static GRAVITY_VECTOR = new Vector2d(0,-0.981)
	static UPDATE_USER_GRAB_WHEN_COLLIDE = true

	static info_compute_values = {
		t_speed_min : 0,
		t_speed_max : 10000,
		r_speed_min : 0,
		r_speed_max : 10000,
		t_acceleration_collision : -1,
	}

	constructor( arg_m, 
		arg_m_local = null,
		arg_shapes_info = null,
		arg_interaction_shapes_info = null,
		obj_parent = null,
	    body = null,
		transform_settings = null,
		name = null)
	{
		this.name = name
		this.body = body
		this.obj_parent = obj_parent

		// BODY
		var in_body_matrix = new Matrix2d()
		
		if( this.obj_parent != null )
			in_body_matrix = this.obj_parent.trsf.get()
		
		
		if( arg_m !== null )
		{
			if( arg_m instanceof Matrix2d)
				in_body_matrix = arg_m
			else
			{
				//console.log(this.body.name,arg_m[2])
				in_body_matrix = new Matrix2d(arg_m) // if not a matrix, convert it to one		
			}
				
		}
				

		if( ( arg_m_local !== null )&&( this.obj_parent != null ))
		{
			let m_parent = this.obj_parent.trsf.get()

			if( arg_m_local instanceof Matrix2d)
				in_body_matrix = arg_m_local.getMult(m_parent)
			else
			{
				let m_local = new Matrix2d(arg_m_local) 
				in_body_matrix = m_local.getMult(m_parent)
			}
		}
		
		let m_body_world = new Matrix2d(in_body_matrix).normalize()

				
		// PARENT
		this.m_parent_to_body = m_body_world
		if( this.obj_parent != null )
		{
			let m_parent = this.obj_parent.trsf.get()
			this.m_parent_to_body = m_body_world.getMult(m_parent.getInverse())
		}





		// SHAPES
		var in_shapes_matices = []
		for( const shape_info of arg_shapes_info )
		{
			let m = in_body_matrix
			if(( shape_info.m !== undefined )&&(shape_info.m !== null))
			{
				if( shape_info.m instanceof Matrix2d)
					m = shape_info.m
				else
					m = new Matrix2d(shape_info.m) // if not a matrix, convert it to one
			}

			if(( shape_info.m_local !== undefined )&&(shape_info.m_local !== null))
			{
				
				let m_local = null
				if( shape_info.m instanceof Matrix2d)
					m_local = shape_info.m_local
				else
					m_local = new Matrix2d(shape_info.m_local) // if not a matrix, convert it to one

				m = m_local.getMult(m_body_world)
			}
			
			in_shapes_matices.push( m )
		}

		//if( arg_shapes_info.length === 0 )
		//	in_shapes_matices.push( new Matrix2d(in_body_matrix) )
		
		this.m_body_to_shapes = []
		for( const m of in_shapes_matices )
			this.m_body_to_shapes.push( m.getMult(m_body_world.getInverse())  )
		

		// INTERACTION
		var in_interactions_matices = []
		for( let i = 0; i < arg_interaction_shapes_info.length; i++ )
		{
			let shape_info = arg_interaction_shapes_info[i]



			let m = in_shapes_matices[i]
			if(( shape_info.m !== undefined )&&(shape_info.m !== null))
			{
				if( shape_info.m instanceof Matrix2d)
					m = shape_info.m
				else
					m = new Matrix2d(shape_info.m) // if not a matrix, convert it to one
			}

			if(( shape_info.m_local !== undefined )&&(shape_info.m_local !== null))
			{
				
				let m_local = null
				if( shape_info.m instanceof Matrix2d)
					m_local = shape_info.m_local
				else
					m_local = new Matrix2d(shape_info.m_local) // if not a matrix, convert it to one

				m = m_local.getMult(m_body_world)
			}		
			
			in_interactions_matices.push( m )
		}

		if( arg_interaction_shapes_info.length === 0 )
			in_interactions_matices = in_shapes_matices

		
		this.m_body_to_interactions = []
		for( let m of in_interactions_matices )
		{
			this.m_body_to_interactions.push( m.getMult(m_body_world.getInverse()) )// to keep track of the interaction matrix without the position and rotation
		}
		


		// ANIMATION
		this.m_body_modif = new Matrix2d() // to keep track of the user interaction movement
	

		// FOR DYN
		this.dyn_data = {
			last_m : null,
			momentum : new Vector2d(),
			angular_momentum : 0,
			t_speed : 0,
			t_speed_last : 0,
			t_speed_normalized : 0,
			r_speed : 0,
			r_speed_last : 0,
			r_speed_normalized : 0,
			t_acceleration : 0,
			r_acceleration : 0,
		}

		this.dyn_data_local = {
			t_speed : new Vector2d(),
			t_speed_last : new Vector2d(),
			r_speed : 0,
			r_speed_last : 0,
			t_acceleration : 0,
			r_acceleration : 0,
		}

		this.transform_limit_args = transform_settings
		this.transform_limit_data = {
			translate_collisionXpositive : false,
			translate_collisionXnegative : false,
			translate_collisionYpositive : false,
			translate_collisionYnegative : false,
			translate_collision_last : false,
			translate_collision_hit : false,
			rotate_collisionPositive : false,
			rotate_collisionNegative : false,
			rotate_collision_last : false,
			translate_collision_hit : false,
		}
		

	}


	//////////////////////////////////////////////////////
	// MANIPULATE IN WOLRD SPACE
	//////////////////////////////////////////////////////

	get( )
	{
		// this.obj_parent.m * this.m_parent_to_body * this.m_body_modif

		return this.m_body_modif.getMult(this.get_init())
	}

	
	set(m)
	{
		this.m_body_modif = m.getMult( this.get_init().getInverse() )
	}

	setTranslate(p)
	{
		let m = this.get()
		m.setRow(2,p)
		this.set(m)
	}
	
	setTranslateX( value )
	{
		let m = this.get()
		m.setRow(2,new Vector2d(value,m.get_row(2).y))
		this.set(m)
	}

	setTranslateY( value )
	{
		let m = this.get()
		m.setRow(2,new Vector2d(m.get_row(2).x,value))
		this.set(m)
	}

	setRotationDeg( value )
	{
		let m = this.get()
		m.setRotationDeg(value)
		this.set(m)
	}




	//////////////////////////////////////////////////////
	// MANIPULATE IN PARENT SPACE
	//////////////////////////////////////////////////////

	get_local()
	{
		// this.obj_parent.m * this.m_parent_to_body * this.m_body_modif
		return this.m_body_modif.getMult(this.m_parent_to_body)			

	}
	
	set_local(m)
	{
		this.m_body_modif = m.getMult( this.m_parent_to_body.getInverse() )
	}

	set_local_translate(p)
	{
		let m = this.get_local()
		m.setRow(2,p)
		this.set_local(m)
	}
	
	set_local_translateX( value )
	{
		let m = this.get_local()
		m.setRow(2,new Vector2d(value,m.get_row(2).y))
		this.set_local(m)
	}

	set_local_translateY( value )
	{
		let m = this.get_local()
		m.setRow(2,new Vector2d(m.get_row(2).x,value))
		this.set_local(m)
	}

	set_local_rotationDeg( value )
	{
		let m = this.get_local()
		m.setRotationDeg(value)
		this.set_local(m)
	}



	//////////////////////////////////////////////////////
	// MANIPULATE IN INIT SPACE
	//////////////////////////////////////////////////////

	get_local_modif()
	{
		// this.obj_parent.m * this.m_parent_to_body * this.m_body_modif
		return this.m_body_modif
	}

	set_local_modif(m)
	{
		this.m_body_modif = m
	}

	set_local_modif_translate(p)
	{
		let m = this.get_local_modif()
		m.setRow(2,p)
		this.set_local_modif(m)
	}
	
	set_local_modif_translateX( value )
	{
		let m = this.get_local_modif()
		m.setRow(2,new Vector2d(value,m.get_row(2).y))
		this.set_local_modif(m)
	}

	set_local_modif_translateY( value )
	{
		let m = this.get_local_modif()
		m.setRow(2,new Vector2d(m.get_row(2).x,value))
		this.set_local_modif(m)
	}

	set_local_modif_rotationDeg( value )
	{
		let m = this.get_local_modif()
		m.setRotationDeg(value)
		this.set_local_modif(m)
	}


	
	//////////////////////////////////////////////////////
	// OTHER
	//////////////////////////////////////////////////////


	get_parent()
	{
		if( this.obj_parent === null )
			return new Matrix2d()
		
		return this.obj_parent.trsf.get()
	}

	get_init()
	{
		// this.obj_parent.m * this.m_parent_to_body * this.m_body_modif
		
		if( this.obj_parent === null )
			return this.m_parent_to_body
		
		return this.m_parent_to_body.getMult(this.obj_parent.trsf.get())		
	}

	get_local_init()
	{
		return this.m_parent_to_body
	}


	

	
	getTranslate()
	{
		let m = this.get()
		return m.get_row(2)
	}

	getTranslateX()
	{
		return this.getTranslate().x
	}

	getTranslateY( )
	{
		return this.getTranslate().y
	}


	get_shapes()
	{
		let m_body_dyn = this.get()

		var shape_matrices = []
		for( const m of this.m_body_to_shapes )
			shape_matrices.push( m.getMult(m_body_dyn) )

		return shape_matrices
	}	

	get_interaction_shapes()
	{
		let m_body_dyn = this.get()

		var interaction_shape_matrices = []
		for( const m of this.m_body_to_interactions )
			interaction_shape_matrices.push( m.getMult(m_body_dyn) )

		return interaction_shape_matrices
	}		

	update(
		transform_settings,
		interaction,
		dyn_settings,
		border_collision_info
	)
	{
		

		let transform_limit_space = ['init','parent'][0]
		let dynamic_space = ['init','parent','world'][0]
		
		let do_interaction = ( (interaction.vCenter_to_userFirstGrab_mLocal != null )&&(interaction.settings.type == 'move' ) )
		
		if( do_interaction )
		{
			// INTERACTION
			let m_world = this.get()
			m_world = this.update_with_user_interaction( m_world, interaction )
			this.set( m_world)

			// TRANSFORM LIMIT
			if( transform_limit_space == 'init' )
			{
				let m_local = this.get_local_modif()
				m_local = this.update_local_with_transform_settings( 
					m_local, 
					transform_settings, 
					interaction,
					transform_limit_space )
				this.set_local_modif( m_local )
			}
			else if( transform_limit_space == 'local' )
			{
				let m_local = this.get_local()
				m_local = this.update_local_with_transform_settings( 
					m_local, 
					transform_settings, 
					interaction,
					transform_limit_space )
				this.set_local( m_local )
			}
			
		}


		if( dyn_settings.enable )
		{
			// DYNAMIC
			if( dynamic_space == 'init' )
			{
				let m_local = this.get_local_modif()
				m_local = this.update_with_dynamics( m_local, dyn_settings )
				this.set_local_modif( m_local )
			}
			else if( dynamic_space == 'local' )
			{
				let m_local = this.get_local()
				m_local = this.update_with_dynamics( m_local, dyn_settings )
				this.set_local( m_local )
			}
			else if( dynamic_space == 'world' )
			{
				let m_local = this.get()
				m_local = this.update_with_dynamics( m_local, dyn_settings )
				this.set( m_local )
			}

			
			// TRANSFORM LIMIT
			if( transform_limit_space == 'init' )
			{
				let m_local = this.get_local_modif()
				m_local = this.update_local_with_transform_settings( m_local, transform_settings )
				this.set_local_modif( m_local )
			}
			else if( transform_limit_space == 'local' )
			{
				let m_local = this.get_local()
				m_local = this.update_local_with_transform_settings( m_local, transform_settings )
				this.set_local( m_local )
			}
			
			//this.update_dynamic_data( dynamic_space )
			


			//m = this.update_with_border_collision( m, border_collision_info )
			
		}


		
		
	}
	
	update_with_user_interaction( m , Interaction )
	{
		
		
		let pUser = Interaction.pUser
		let pCenter = m.get_row(2)

		let vCenter_to_userFirstGrab_mLocal = Interaction.vCenter_to_userFirstGrab_mLocal
		let vCenter_to_userFirstGrab = vCenter_to_userFirstGrab_mLocal.getMult(m, true)
		
		/*
		let pUserGrab = pCenter.getAdd( vCenter_to_userFirstGrab )
		
		//vCenter_to_userGrab.log('vCenter_to_userGrab')

		// pATTACH
		
		let _vUser_to_userGrab = pUserGrab.getSub(pUser)
		let _vUser_to_userGrab_mag = Math.min( _vUser_to_userGrab.mag(),
			Interaction.settings.radius_threshold)
		
			_vUser_to_userGrab.normalize()
			_vUser_to_userGrab.mult(_vUser_to_userGrab_mag )
		let _pUserGrab_modif = pUser.getAdd(_vUser_to_userGrab)
		
		let vCenter_to_userGrab_adjusted = _pUserGrab_modif.getSub(pCenter)
		*/

		// SOLVE MATRIX
		let _m = new Matrix2d(m)
		
		// SOLVE MATRIX ROTATE
		let aMouseAttract = 0
		if( 0 < Interaction.settings.rotate_resolution_priority)
		{
			// update matrix tmp
			let vCenter_to_user = Interaction.pUser.getSub(pCenter)
			vCenter_to_user.normalize()			
			vCenter_to_userFirstGrab.normalize()
			let aDelta = vCenter_to_user.getRotation(vCenter_to_userFirstGrab, false)
			_m.rotate(aDelta*Interaction.settings.rotate_resolution_priority)
			
			// get force
			aMouseAttract = aDelta*Interaction.settings.rotate_resolution_priority*Interaction.settings.coef
			
		}
		// solve translate
		let _vCenter_to_userGrab_afterRotate = vCenter_to_userFirstGrab_mLocal.getMult( _m, true )
		let pUserGrab_afterRotate = pCenter.getAdd( _vCenter_to_userGrab_afterRotate )	 
		let vDelta = pUser.getSub(pUserGrab_afterRotate)
		
		// get force
		let vMouseAttract = vDelta.getMult(Interaction.settings.coef)

		//add to matrix
		if( Interaction.settings.do_translation == true)
			m.setRow(2,m.get_row(2).getAdd(vMouseAttract))

		//console.log(aMouseAttract)
		m.rotate(aMouseAttract)	

		return m
	}




	update_local_with_dynamics( m_local, dyn_settings )
	{
		//ADD DYN
		let userInteracting = this.body.interaction.vCenter_to_userFirstGrab_mLocal !== null

		
		let p = m_local.get_row(2)
		let vMomentum = this.dyn_data_local.t_speed.getMult(1-dyn_settings.friction_translate)
	
		let pNext = p.getAdd(vMomentum)
		let aNext = this.dyn_data_local.a_speed*(1-dyn_settings.friction_rotate)
	
		if(dyn_settings.enable_gravity)
		{
			pNext.add(Transform.GRAVITY_VECTOR.getMult(dyn_settings.mass))
		}

		for(let i = 0; i < dyn_settings.custom_forces.length; i++)
		{
			let force_info = dyn_settings.custom_forces[i]
			let v = pNext.getSub(force_info.p)
			
			if(0 < force_info.influence_radius)
			{
				
				if(v.mag() < force_info.influence_radius)
				{
					
					let vForce =  v.getMult(force_info.strength)
					pNext.add(vForce)
				}
			}
			else
			{
				let vForce = v.getMult(force_info.strength)
				pNext.add(vForce)
			}
			
		}

		if( userInteracting == false )
		{
			m_local.setRow(2,pNext)
			m_local.rotate(aNext)
		}
			

		return m_local
	}

	update_with_dynamics( m, dyn_settings )
	{
		//ADD DYN
		let userInteracting = this.body.interaction.vCenter_to_userFirstGrab_mLocal !== null


		let p = m.get_row(2)
		let vMomentum = this.dyn_data.momentum.getMult(1-dyn_settings.friction_translate)
	
		let pNext = p.getAdd(vMomentum)
		let aNext = this.dyn_data.angular_momentum*(1-dyn_settings.friction_rotate)
	
		if(dyn_settings.enable_gravity)
		{
			pNext.add(Transform.GRAVITY_VECTOR.getMult(dyn_settings.mass))
		}

		for(let i = 0; i < dyn_settings.custom_forces.length; i++)
		{
			let force_info = dyn_settings.custom_forces[i]
			let v = pNext.getSub(force_info.p)
			
			if(0 < force_info.influence_radius)
			{
				
				if(v.mag() < force_info.influence_radius)
				{
					
					let vForce =  v.getMult(force_info.strength)
					pNext.add(vForce)
				}
			}
			else
			{
				let vForce = v.getMult(force_info.strength)
				pNext.add(vForce)
			}
			
		}
		
		if( userInteracting == false )
		{
			m.setRow(2,pNext)
			m.rotate(aNext)
		}
			

		return m
	}

	update_with_border_collision( m, border_collision_info )
	{
		if( border_collision_info.do_border_collision )
		{
			let pCenter = m.get_row(2)
			let vX = m.get_row(0)
			let vY = m.get_row(1)
			let min_radius = Math.min(vX.mag(),vY.mag())

			
			// first resolve center core
			for( let i = 0 ; i < 4 ;i++)
			{
				let v = pCenter.getSub(border_collision_info.borders_center_points[i])
				let vBorder = border_collision_info.borders_normals[i].getNormal()
				vBorder.normalize()
				let dot_proj = v.dot(vBorder)
				let pProj = vBorder.mult(dot_proj).getAdd(border_collision_info.borders_center_points[i])
				let v_proj_to_center = pCenter.getSub(pProj)
				
				let side_dot = v_proj_to_center.dot(border_collision_info.borders_normals[i])
				let isOnScreenSide = 0 < side_dot
				if ( isOnScreenSide )
				{
					if( v_proj_to_center.mag() < min_radius )
					{
						let push_mag = min_radius - v_proj_to_center.mag() 
						let vPush =  v_proj_to_center.getNormalized()
						vPush.mult(push_mag )
						pCenter.add(vPush)
					}
				}
				else
				{
					let push_mag = v_proj_to_center.mag()+min_radius
					let vPush =  v_proj_to_center.getNormalized()
					vPush.mult(-push_mag )
					pCenter.add(vPush)
				}
			}
			m.setRow(2,pCenter)

			// solve
		
			/*

			for( let i = 0 ; i < 4 ;i++)
			{
				pCenter = this.m.get_row(2)

				vX = this.m.get_row(0)
				vY = this.m.get_row(1)					
				let points = [
					pCenter.getAdd(vX.getMult(-1)).getAdd(vY),
					pCenter.getAdd(vX).getAdd(vY),
					pCenter.getAdd(vX).getAdd(vY.getMult(-1)),
					pCenter.getAdd(vX.getMult(-1)).getAdd(vY.getMult(-1)),
				]

				for( let j = 0 ; j < 4 ;j++)
				{


					let v = points[j].getSub(this.borders_center_points[i])
					let vBorder = this.borders_normals[i].getNormal()
					vBorder.normalize()
					let dot_proj = v.dot(vBorder)
					let pProj = vBorder.mult(dot_proj).getAdd(this.borders_center_points[i])
					let v_proj_to_center = pCenter.getSub(pProj).normalize()
					let v_proj_to_point = points[j].getSub(pProj)

					let side_dot = v_proj_to_point.dot(this.borders_normals[i])
					let isOnScreenSide = 0 < side_dot
					if ( isOnScreenSide == false )
					{
						let push_mag = v_proj_to_point.mag()
						
						let vPushToCenter_mag = v_proj_to_point.dot(v_proj_to_center)
						let vPushToCenter = v_proj_to_center.getMult(vPushToCenter_mag)

						let vPushRot = v_proj_to_point.getSub(vPushToCenter)
						let _p = points[i].getAdd(vPushRot)
						let vA = points[i].getSub(pCenter)
						let vB = _p.getSub(pCenter)
						let rot = vA.getRotation(vB)

						this.m.setRow(2,this.m.get_row(2).add(vPushToCenter))
						this.m.rotate(rot)
						

					}
				}
			}
			this.m.setRow(2,pCenter)			
			*/

		}	
		
		return m
	}

	update_local_with_transform_settings( 
		m_local , 
		transform_settings, 
		Interaction = null,
		transform_limit_space = null )
	{
		/*
		let m_ref = null
		if( transform_settings.parent_limit_space == true )
			m_ref = this.obj_parent.trsf.get()
		else
			m_ref = this.get_init()	

		let m_local = m.getMult(m_ref.getInverse())
		*/
		transform_settings = this.transform_limit_args
		
		this.transform_limit_data.translate_collision_last = this.transform_limit_data.translate_collision
		if ( transform_settings.translate_limits != null )
		{
			let xLimits = transform_settings.translate_limits[0]
			let yLimits = transform_settings.translate_limits[1]


			let p_local = m_local.get_row(2)
			
			
			
			
			

			// limite axe X
			let x_new = Math.min(xLimits[1], p_local.x)
			this.transform_limit_data.translate_collisionXpositive = false
			if( 0.1 <  p_local.x - xLimits[1])
				this.transform_limit_data.translate_collisionXpositive = true

			x_new = Math.max(xLimits[0], x_new)
			this.transform_limit_data.translate_collisionXnegative = false
			if( 0.1 <  xLimits[0] - p_local.x )
				this.transform_limit_data.translate_collisionXnegative = true

			// limite axe Y
			let y_new = Math.min(yLimits[1], p_local.y)
			this.transform_limit_data.translate_collisionYpositive = false
			if( 0.1 < p_local.y - yLimits[1] )
				this.transform_limit_data.translate_collisionYpositive = true

			y_new = Math.max(yLimits[0], y_new)		
			this.transform_limit_data.translate_collisionYnegative = false		
			if( 0.1 < yLimits[0] - p_local.y  )
				this.transform_limit_data.translate_collisionYnegative = true
			
			//this.transform_limit_data.translate_collision_hit = false
			//if( this.transform_limit_data.translate_collision != this.transform_limit_data.translate_collision_last)
			//	this.transform_limit_data.translate_collision_hit = true

			let p_local_new = new Vector2d( x_new, y_new )
			m_local.setRow( 2, p_local_new )



			// UPDATE INTERACTION VECTOR
			if(( Interaction !== null)&&( Transform.UPDATE_USER_GRAB_WHEN_COLLIDE ))
			{
				// parent * init * modif

				// vCenter_to_userFirstGrab_mLocal is local compare m
				// m_local p_local are local compare m_local

				// CONVERTION...
			
				let p_before_collide = null
				let p_after_collide = null
				if( transform_limit_space === 'init' )
				{
					let m_init = this.get_init()
					p_before_collide = p_local.getMult( m_init )
					p_after_collide = p_local_new.getMult( m_init )
				}
				else if( transform_limit_space === 'parent' )
				{
					let m_parent = this.get_parent()
					p_before_collide = p_local.getMult( m_parent )
					p_after_collide = p_local_new.getMult( m_parent )			
				}

				

				let m_out_inv = this.get().getInverse()
				let p_local_mOut = p_before_collide.getMult(m_out_inv)
				let p_local_mOut_new = p_after_collide.getMult(m_out_inv)	

				let v_transform_delta_local = p_local_mOut.getSub(p_local_mOut_new)					

				Interaction.update_user_Grab_length( v_transform_delta_local )

			}
			
		}
		
		
		this.transform_limit_data.rotate_collision_last = this.transform_limit_data.rotate_collision
		if ( transform_settings.rotate_limits != null )
		{
			let r = m_local.getRotation() // 0 to 360
			let r_pos = r // 0 to 360

			// -180 to 180
			let r_max =  transform_settings.rotate_limits[1]
			let r_min = transform_settings.rotate_limits[0]
			
			// -0 to -360
			let r_max_pos = r_max 
			if( r_max < 0  )
				r_max_pos = r_max + 360

			let r_min_pos = r_min
			if( r_min_pos < 0 )
				r_min_pos = r_min + 360

			let r_middle = ( (r_max - r_min)/2 + r_min )% 360
			let r_middle_opposite = ( r_middle + 180 )% 360

			// compute new r
			let r_pos_clamped = r_pos

			// MAX CLAMP
			if( r_max_pos < r_middle_opposite )
			{
				if( ( r_max_pos < r_pos_clamped )&&( r_pos_clamped <= r_middle_opposite ) )
					r_pos_clamped = r_max_pos
			}
			else
			{
				if( ( r_max_pos < r_pos_clamped )&&( r_pos_clamped <= 360 ) )
					r_pos_clamped = r_max_pos	
				if( ( 0 < r_pos_clamped )&&( r_pos_clamped <= r_middle_opposite ) )
					r_pos_clamped = r_max_pos						
			}

			// MIN CLAMP
			if( r_middle_opposite < r_min_pos  )
			{
				if( ( r_middle_opposite < r_pos_clamped )&&( r_pos_clamped <= r_min_pos ) )
					r_pos_clamped = r_min_pos
			}
			else
			{
				if( ( r_middle_opposite < r_pos_clamped )&&( r_pos_clamped <= 360 ) )
					r_pos_clamped = r_min_pos	
				if( ( 0 < r_pos_clamped )&&( r_pos_clamped <= r_min_pos ) )
					r_pos_clamped = r_min_pos						
			}


			let r_clamped = r_pos_clamped 

			
			this.transform_limit_data.rotate_collisionPositive = false
			if( 0 <  r - r_clamped  )
				this.transform_limit_data.rotate_collisionPositive = true

			this.transform_limit_data.rotate_collisionNegative = false
			if(  r - r_clamped < 0)
				this.transform_limit_data.rotate_collisionNegative = true

			this.transform_limit_data.rotate_collision_hit = false
			if( this.transform_limit_data.rotate_collision != this.transform_limit_data.rotate_collision_last)
				this.transform_limit_data.rotate_collision_hit = true
			
			m_local.setRotation(r_clamped)


			

			// UPDATE INTERACTION VECTOR
			if(( Interaction !== null)&&( Transform.UPDATE_USER_GRAB_WHEN_COLLIDE ))
			{
				let r_delta = r - r_clamped
				Interaction.update_user_Grab_orient( r_delta )
				
					
			}

			
		}	
			
		//parent_limit_space : false,
		//translate_limits: [[-100,100],[0,0]],
		//rotate_limits: [-15,14],
		return m_local
	}


	update_dynamic_data( dynamic_space )
	{
		let m = this.get()
		if( dynamic_space == 'init' )
			m = this.get_local_modif()
		else if( dynamic_space == 'local' )
			m = this.get_local()
		else if( dynamic_space == 'world' )
			m = this.get()

		

		if( this.dyn_data.last_m === null )
			this.dyn_data.last_m = new Matrix2d(m)


		//=====================================================
		//========================================= WOLRD SPACE 
		//=====================================================

		// GET MOMENTUM
		let p = m.get_row(2)
		let last_p = this.dyn_data.last_m.get_row(2)

		let momentum = p.getSub(last_p)
		
		let momentum_mag = momentum.mag()
		momentum.normalize()
		momentum.mult(momentum_mag)	
		this.dyn_data.momentum = momentum	



		// GET ANGULAR MOMENTUM
		let r = m.getRotation();
		let rLast = this.dyn_data.last_m.getRotation();
	

		if( r - rLast > 180 )
			r = r - 360
		else if( r - rLast < -180 )
			r = r + 360

		let angular_momentum = r - rLast
		/*
		if( 180 < angular_momentum )
			angular_momentum -= 360
		if( angular_momentum < -180 )
			angular_momentum += 360	
		*/

		this.dyn_data.angular_momentum = angular_momentum	


		// speed
		this.dyn_data.t_speed_last = this.dyn_data.t_speed
		this.dyn_data.r_speed_last = this.dyn_data.r_speed


		this.dyn_data.t_speed = momentum_mag
		this.dyn_data.r_speed = angular_momentum

		let min_v = Transform.info_compute_values.t_speed_min
		let max_v = Transform.info_compute_values.r_speed_max
		this.dyn_data.t_speed_normalized = (momentum_mag - min_v)/(max_v-min_v)
		
		min_v = Transform.info_compute_values.r_speed_min
		max_v = Transform.info_compute_values.r_speed_max
		this.dyn_data.r_speed_normalized = (angular_momentum - min_v)/(max_v-min_v)
		


		// accelecation
		this.dyn_data.t_acceleration = this.dyn_data.t_speed - this.dyn_data.t_speed_last
		this.dyn_data.r_acceleration = this.dyn_data.r_speed - this.dyn_data.r_speed_last
		

		//===========================================================
		//========================================= MODIF LOCAL SPACE
		//===========================================================

		// speed local
		let m_init = this.get_init()
		let m_init_inv = m_init.getInverse()
		
		let m_local = m.getMult( m_init_inv )
		let last_m_local = this.dyn_data.last_m.getMult( m_init_inv )

		let p_local = m_local.get_row(2)
		let last_p_local = last_m_local.get_row(2)

		
		this.dyn_data_local.t_speed_last = this.dyn_data_local.t_speed 
		this.dyn_data_local.t_speed = p_local.getSub(last_p_local)


		// angular momentum local
		let angular_momentum_local = m_local.getRotation() - last_m_local.getRotation()
		
		if( 180 < angular_momentum_local )
			angular_momentum_local -= 360
		if( angular_momentum_local < -180 )
			angular_momentum_local += 360	

		this.dyn_data_local.r_speed_last = this.dyn_data_local.r_speed
		this.dyn_data_local.r_speed = angular_momentum	

		// acceleration  local
		this.dyn_data_local.t_acceleration = this.dyn_data_local.t_speed.getSub(this.dyn_data_local.t_speed_last)
		this.dyn_data_local.r_acceleration = this.dyn_data_local.r_speed - this.dyn_data_local.r_speed_last
		

		
		// last m
		this.dyn_data.last_m.set(m) 

		
	}



}




class Event{

	static HISTORY_NBR = 40

	static THRESHOLD = {
		frame_nbr:{
			touch_up_fix : 30,
			tap : 10,
			pause : 50,
			idle : 200,
		},
		distance:{
			move : 50,
			flick : 0,
		},
		dot:{
			swipe:0.5
		}
	}

	static VECTORS = {
		up: new Vector2d(0,1),
		down: new Vector2d(0,-1),
		left: new Vector2d(-1,0),
		right: new Vector2d(1,0),
	}

	static unselected_events_names = [
		'unselected',
		'idle'
	]

	constructor(Game_engine,Obj, event_type )
	{
		this.Game_engine = Game_engine
		this.Obj = Obj
		this.user_event_names = []
		this.event_type = event_type


		this.data = {
			'user':{},
			'obj':{},
		}
		// FILL FROM USER
		for( const key in Game_engine.User.Event.data[event_type] )
		{
			this.user_event_names.push( key )
			this.data.user[key] ={ status:false, count:0, history:[]  }	
		}

		
		// HOLD
		this.data.user['hold']       = { status:false, count:0, history:[]  }// select and pause	
		this.data.user['unselected'] = { status:false, count:0, history:[]  }// select and pause	
		this.data.user['idle']       = { status:false, count:0, history:[]  }// select and pause	
		
		this.unselected_events_names = Event.unselected_events_names
		this.selected_events_names = []
		for( let event_name in this.data.user )
		{
			if( this.unselected_events_names.includes(event_name) == false )
				this.selected_events_names.push(event_name)
		}

		// OBJ EVENT
		this.data.obj['move_t']  = { status:false, count:0, history:[]  }// select and pause	
		this.data.obj['move_tx+']  = { status:false, count:0, history:[]  }// select and pause	
		this.data.obj['move_tx-']  = { status:false, count:0, history:[]  }// select and pause	
		this.data.obj['move_ty+']  = { status:false, count:0, history:[]  }// select and pause	
		this.data.obj['move_ty-']  = { status:false, count:0, history:[]  }// select and pause	
		this.data.obj['move_r+']  = { status:false, count:0, history:[]  }// select and pause	
		this.data.obj['move_r-']  = { status:false, count:0, history:[]  }// select and pause	
		this.data.obj['limit_hit_tx+']  = { status:false, count:0, history:[]  }// select and pause	
		this.data.obj['limit_hit_tx-']  = { status:false, count:0, history:[]  }// select and pause	
		this.data.obj['limit_hit_ty+']  = { status:false, count:0, history:[]  }// select and pause	
		this.data.obj['limit_hit_ty-']  = { status:false, count:0, history:[]  }// select and pause	
		this.data.obj['limit_hit_r+']  = { status:false, count:0, history:[]  }// select and pause	
		this.data.obj['limit_hit_r-']  = { status:false, count:0, history:[]  }// select and pause	
				
	}
	
	update_from_user()
	{
		for( let event of this.user_event_names )
			this.data.user[event].status = this.Game_engine.User.Event.data[this.event_type][event].status
	}
	
	
	clear()
	{
		
		if( this.is_selected() )
		{
			for( let event of this.unselected_events_names )
				this.data.user[event] = { status:false, count:0, history:[] }
		}
		else
		{
			for( let event of this.selected_events_names )
				this.data.user[event] = { status:false, count:0, history:[] }
		}
			

			
	}
	
	is_selected()
	{
		return this.Game_engine.User.Selection.is_selected( this.Obj )
	}

	update()
	{
		
		if( this.is_selected() )
		{

			this.update_from_user()

			/////////////////////////////////////////////////////////////
			// OTHER
			/////////////////////////////////////////////////////////////

			// HOLD
			var obj_already_drag = false
			for( let drag_past of this.data.user.move.history )
			{
				if( drag_past )
				{
					obj_already_drag = true
					break
				}
			}
			
			this.data.user.hold.status = false
			if( this.data.user.pause.status && ( obj_already_drag == false ) )
			{
				this.data.user.pause.status = false
				this.data.user.hold.status = true
			}
			



			/////////////////////////////////////////////////////////////
			// HISTORY
			/////////////////////////////////////////////////////////////

			//this.add_to_history( )
			for (const key of this.selected_events_names) 
				history_fill(
					this.data.user[key].history,
					this.data.user[key].status,	
					this.HISTORY_NBR
				)

		}
		else
		{
			this.clear()

			/////////////////////////////////////////////////////////////
			// NOT SELECTED
			/////////////////////////////////////////////////////////////

			
			this.data.user['unselected'].status = true


			this.data.user.idle.status = false
			
			if( this.data.user.unselected.status )
			{
				this.data.user.idle.status = Event.THRESHOLD.frame_nbr.idle < this.data.user.unselected.history.length
				
			}
	

			for (const key of this.unselected_events_names) 
				history_fill(
					this.data.user[key].history,
					this.data.user[key].status,	
					this.HISTORY_NBR
				)
			
		}

		const T_SPEED_MIN = 0.001 // 0.001
		const R_SPEED_MIN = 0.01 // 0.01
		const T_ACCELERATION_COLLISION_MIN = 1 // 1
		const R_ACCELERATION_COLLISION_MIN = -0.1 // -0.1
		
		let tx_locked = ( (this.Obj.trsf.transform_limit_args.translate_limits != null)&&
						(this.Obj.trsf.transform_limit_args.translate_limits[0][0] === 0 )&&
						(this.Obj.trsf.transform_limit_args.translate_limits[0][1] === 0))

		let ty_locked = ( (this.Obj.trsf.transform_limit_args.translate_limits != null)&&
						(this.Obj.trsf.transform_limit_args.translate_limits[1][0] === 0 )&&
						(this.Obj.trsf.transform_limit_args.translate_limits[1][1] === 0))

		let r_locked = ( (this.Obj.trsf.transform_limit_args.rotate_limits != null)&&
						(this.Obj.trsf.transform_limit_args.rotate_limits[0] === 0 )&&
						(this.Obj.trsf.transform_limit_args.rotate_limits[1] === 0))
					


		this.data.obj['move_t'].status = false  
		this.data.obj['move_tx+'].status = false  
		this.data.obj['move_tx-'].status = false  

		if ( ( tx_locked === false)&&
			( T_SPEED_MIN < Math.abs(this.Obj.trsf.dyn_data_local.t_speed.x)  )  )
		{
			this.data.obj['move_t'].status = true

			let v = this.Obj.trsf.dyn_data_local.t_speed
			if( 0.9 < v.dot(Event.VECTORS.left) )
				this.data.obj['move_tx+'].status = true
			else if( 0.9 < v.dot(Event.VECTORS.right) )
				this.data.obj['move_tx-'].status = true
		} 
		
		this.data.obj['move_ty+'].status = false  
		this.data.obj['move_ty-'].status = false
		if ( ( ty_locked === false)&&  		
			( T_SPEED_MIN < Math.abs(this.Obj.trsf.dyn_data_local.t_speed.y ) ) )
		{
			this.data.obj['move_t'].status = true

			let v = this.Obj.trsf.dyn_data_local.t_speed
			if( 0.9 < v.dot(Event.VECTORS.up) )
				this.data.obj['move_ty+'].status = true
			else if( 0.9 < v.dot(Event.VECTORS.down) )
				this.data.obj['move_ty-'].status = true
		}    
			
			

		this.data.obj['move_r+'].status = false  
		this.data.obj['move_r-'].status = false  
		if ( r_locked === false )
		{
			if ( R_SPEED_MIN < this.Obj.trsf.dyn_data_local.r_speed  )     
				this.data.obj['move_r+'].status = true
	
			if ( this.Obj.trsf.dyn_data_local.r_speed < -R_SPEED_MIN )     
				this.data.obj['move_r-'].status = true
		}
		

	
		
		this.data.obj['limit_hit_tx+'].status = false
		this.data.obj['limit_hit_tx-'].status = false
	
		if( tx_locked === false )
		{
			if( ( this.Obj.trsf.dyn_data_local.t_acceleration.x < -T_ACCELERATION_COLLISION_MIN )&&
			( this.Obj.trsf.transform_limit_data.translate_collisionXpositive  )  )
			this.data.obj['limit_hit_tx+'].status = true
			
			if( ( T_ACCELERATION_COLLISION_MIN  < this.Obj.trsf.dyn_data_local.t_acceleration.x  )&&
				( this.Obj.trsf.transform_limit_data.translate_collisionXnegative  )  )
				this.data.obj['limit_hit_tx-'].status = true
		}

		this.data.obj['limit_hit_ty+'].status = false
		this.data.obj['limit_hit_ty-'].status = false
		
		if( ty_locked === false )
		{
			if( ( this.Obj.trsf.dyn_data_local.t_acceleration.y < -T_ACCELERATION_COLLISION_MIN )&&
			( this.Obj.trsf.transform_limit_data.translate_collisionYpositive  )  )
			this.data.obj['limit_hit_ty+'].status = true
			
			if( ( T_ACCELERATION_COLLISION_MIN < this.Obj.trsf.dyn_data_local.t_acceleration.y  )&&
				( this.Obj.trsf.transform_limit_data.translate_collisionYnegative  )  )
				this.data.obj['limit_hit_ty-'].status = true
		}
		
	


		this.data.obj['limit_hit_r+'].status = false
		this.data.obj['limit_hit_r-'].status = false
		if( r_locked === false )
		{
			if( ( this.Obj.trsf.dyn_data_local.r_acceleration < R_ACCELERATION_COLLISION_MIN )&&
				( this.Obj.trsf.transform_limit_data.rotate_collisionPositive )) 
				this.data.obj['limit_hit_r+'].status = true
			

			
			if( ( this.Obj.trsf.dyn_data_local.r_acceleration < R_ACCELERATION_COLLISION_MIN )&&
				( this.Obj.trsf.transform_limit_data.rotate_collisionNegative  ) )
				this.data.obj['limit_hit_r-'].status = true		
		}


		for (const key in this.data.obj) 
			history_fill(
				this.data.obj[key].history,
				this.data.obj[key].status,	
				this.HISTORY_NBR
			)

	}


}


function args_get_color(color)
{
	let stroke_color = null
	if( (color !== null)&&( color !== undefined ))
	{
		stroke_color = color
		if(typeof stroke_color === 'string' || stroke_color instanceof String)
			stroke_color = COLORS_TO_RGB[color].slice()
	}
	return stroke_color
}

