"""assets/cat.glb -> assets/cat.blend, for looking at or touching up in Blender."""
import bpy,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=R+'/assets/cat.glb'); arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
b=bpy.data.objects['body']; print('blend: %d bones, body %d verts, %d groups'%(len(arm.data.bones),len(b.data.vertices),len(b.vertex_groups))); bpy.ops.wm.save_as_mainfile(filepath=R+'/assets/cat.blend',compress=True)
