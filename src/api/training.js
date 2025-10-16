// 文件路径例如：@/api/training.js

import request from "@/utils/request";
import config from "@/config";

/**
 * 获取所有历史训练记录
 * @param {Object} params - 查询参数（可选，如分页、过滤条件等）
 * @returns {Promise}
 */
export function getTrainingAll(params) {
  return request({
    url: `${config.apiBaseUrl}${config.getTrainingAll}`,
    method: "GET",
    params, 
  });
}

/**
 * 保存训练会话的平均分
 * @param {Object} data - 提交的数据
 * @returns {Promise}
 */
export function saveTrainingScore(data) {
  return request({
    url: `${config.apiBaseUrl}${config.getScore}`, 
    method: 'POST',
    data
  });
}

/**
 * 删除指定的训练记录
 * @param {string} sessionId - 要删除的训练记录的会话ID
 * @returns {Promise}
 */
export function deleteTraining(sessionId) {
  return request({
    url: `${config.apiBaseUrl}/api/training/${sessionId}`, 
    method: 'DELETE',
    params: { session_id: sessionId } 
  });
}

