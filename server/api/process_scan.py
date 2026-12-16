import sys
import os
import subprocess
import open3d as o3d
import trimesh
import numpy as np

def log_progress(percent):
    print(f"PROGRESS:{percent}", flush=True)

def run_command(cmd, desc):
    print(f"Running {desc}...")
    result = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if result.returncode != 0:
        raise Exception(f"{desc} failed: {result.stderr}")

def run_colmap(images_dir, output_dir):
    os.makedirs(output_dir, exist_ok=True)
    database_path = os.path.join(output_dir, "database.db")
    sparse_dir = os.path.join(output_dir, "sparse")
    dense_dir = os.path.join(output_dir, "dense")
    os.makedirs(sparse_dir, exist_ok=True)
    
    # feature_extractor
    run_command(["colmap", "feature_extractor", "--database_path", database_path, "--image_path", images_dir, "--SiftExtraction.use_gpu", "0"], "Feature Extraction")
    log_progress(10)
    
    # exhaustive_matcher
    run_command(["colmap", "exhaustive_matcher", "--database_path", database_path, "--SiftMatching.use_gpu", "0"], "Exhaustive Matching")
    log_progress(25)
    
    # mapper
    run_command(["colmap", "mapper", "--database_path", database_path, "--image_path", images_dir, "--output_path", sparse_dir], "Mapper")
    log_progress(45)
    
    # Find model 0
    model_0_dir = os.path.join(sparse_dir, "0")
    if not os.path.exists(model_0_dir):
        raise Exception("Mapper did not produce a model 0")
        
    os.makedirs(dense_dir, exist_ok=True)
    
    # image_undistorter
    run_command(["colmap", "image_undistorter", "--image_path", images_dir, "--input_path", model_0_dir, "--output_path", dense_dir, "--output_type", "COLMAP"], "Image Undistorter")
    log_progress(60)
    
    # patch_match_stereo
    run_command(["colmap", "patch_match_stereo", "--workspace_path", dense_dir, "--workspace_format", "COLMAP", "--PatchMatchStereo.gpu_index", "-1"], "Patch Match Stereo")
    log_progress(75)
    
    # stereo_fusion
    fused_ply = os.path.join(dense_dir, "fused.ply")
    run_command(["colmap", "stereo_fusion", "--workspace_path", dense_dir, "--workspace_format", "COLMAP", "--input_type", "geometric", "--output_path", fused_ply], "Stereo Fusion")
    log_progress(85)
    
    return fused_ply

def convert_to_glb(ply_path, output_dir):
    glb_path = os.path.join(output_dir, "model.glb")
    obj_path = os.path.join(output_dir, "temp_model.obj")
    
    print("Loading point cloud in open3d...")
    pcd = o3d.io.read_point_cloud(ply_path)
    
    print("Estimating normals...")
    pcd.estimate_normals(search_param=o3d.geometry.KDTreeSearchParamHybrid(radius=0.1, max_nn=30))
    pcd.orient_normals_consistent_tangent_plane(100)
    log_progress(90)
    
    print("Poisson surface reconstruction...")
    mesh, densities = o3d.geometry.TriangleMesh.create_from_point_cloud_poisson(pcd, depth=9)
    
    print("Filtering low density vertices...")
    densities = np.asarray(densities)
    density_threshold = np.quantile(densities, 0.01)
    vertices_to_remove = densities < density_threshold
    mesh.remove_vertices_by_mask(vertices_to_remove)
    
    o3d.io.write_triangle_mesh(obj_path, mesh)
    log_progress(95)
    
    print("Converting to GLB...")
    mesh_trimesh = trimesh.load(obj_path, force='mesh')
    mesh_trimesh.export(glb_path)
    
    log_progress(100)
    return glb_path

def main():
    if len(sys.argv) < 3:
        print("ERROR:Missing arguments")
        sys.exit(1)
        
    images_dir = sys.argv[1]
    output_dir = sys.argv[2]
    
    try:
        fused_ply = run_colmap(images_dir, output_dir)
        glb_path = convert_to_glb(fused_ply, output_dir)
        print(f"SUCCESS:{glb_path}")
    except Exception as e:
        print(f"ERROR:{str(e)}")
        sys.exit(1)

if __name__ == "__main__":
    main()
